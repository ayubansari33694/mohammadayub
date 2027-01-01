import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";
import { storageReady, usesBlob } from "../soon";
import { merge, type Content, type Stored } from "./shape";

/**
 * Where the admin's changes are kept: the same public Blob store as the switch (on this computer: .local-data/).
 * Every save writes a new version file (never read from an old copy), and the last ones are kept so AYUB can go back.
 * LATEST is one more copy at a fixed address: while building, the store can only be read by address, not listed.
 */
const DIR = "portfolio/content/";
const LATEST = "portfolio/content.json";
const UPLOADS = "portfolio/uploads/";
const KEEP = 20;
const LOCAL = path.join(process.cwd(), ".local-data");
export const localUploads = path.join(LOCAL, "uploads");
export const CONTENT_TAG = "site-content";

const storeId = () => (process.env.BLOB_STORE_ID?.replace(/^store_/, "") || /^vercel_blob_rw_([^_]+)_/.exec(process.env.BLOB_READ_WRITE_TOKEN ?? "")?.[1] || "").toLowerCase();

async function fetchJson(url: string): Promise<Stored | null> {
  let problem: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6000) });
      if (res.status === 404) return null;
      if (res.ok) return (await res.json()) as Stored;
      problem = new Error(`storage answered ${res.status}`);
    } catch (e) {
      problem = e;
    }
    await new Promise((r) => setTimeout(r, 300 * (i + 1)));
  }
  throw problem; // never mistake a hiccup for "nothing saved"
}

type Version = { name: string; url: string };
/** Newest first. */
async function versions(): Promise<Version[]> {
  let all: Version[] = [];
  if (usesBlob()) {
    const { list } = await import("@vercel/blob");
    all = (await list({ prefix: DIR, limit: 1000 })).blobs.map((b) => ({ name: b.pathname.slice(DIR.length), url: b.url }));
  } else if (storageReady()) {
    const dir = path.join(LOCAL, "content");
    all = (await fs.readdir(dir).catch(() => [] as string[])).map((n) => ({ name: n, url: path.join(dir, n) }));
  }
  return all.filter((v) => v.name.endsWith(".json")).sort((a, b) => (a.name < b.name ? 1 : -1));
}
const readVersion = async (v: Version) => (usesBlob() ? fetchJson(v.url) : (JSON.parse(await fs.readFile(v.url, "utf8")) as Stored));

export async function readStored(): Promise<Stored | null> {
  if (usesBlob() && process.env.NEXT_PHASE === "phase-production-build") return fetchJson(`https://${storeId()}.public.blob.vercel-storage.com/${LATEST}?t=${Date.now()}`);
  const [last] = await versions();
  return last ? readVersion(last) : null;
}
export const listVersions = async () => (await versions()).map((v) => v.name);
export async function readNamed(name: string): Promise<Stored | null> {
  const v = (await versions()).find((x) => x.name === name);
  return v ? readVersion(v) : null;
}

/** The content every page uses. Kept until something is saved. */
const cached = unstable_cache(readStored, ["portfolio-content", process.env.VERCEL_DEPLOYMENT_ID ?? "local"], { tags: [CONTENT_TAG] });
export const getContent = async (): Promise<Content> => merge(await cached());

export async function writeStored(data: Stored): Promise<void> {
  const old = await versions();
  const name = `${data.updated.replace(/[:.]/g, "-")}.json`;
  const body = JSON.stringify(data);
  const extra = old.slice(KEEP - 1);
  if (usesBlob()) {
    const { put, del } = await import("@vercel/blob");
    const opt = { access: "public", contentType: "application/json", addRandomSuffix: false } as const;
    await put(LATEST, body, { ...opt, allowOverwrite: true, cacheControlMaxAge: 60 });
    await put(DIR + name, body, opt);
    if (extra.length) await del(extra.map((v) => v.url)).catch(() => {});
    return;
  }
  if (!storageReady()) throw new Error("Storage is not connected");
  await fs.mkdir(path.join(LOCAL, "content"), { recursive: true });
  await fs.writeFile(path.join(LOCAL, "content", name), body);
  await Promise.all(extra.map((v) => fs.unlink(v.url).catch(() => {})));
}

export async function writeUpload(name: string, data: Buffer, type: string): Promise<string> {
  if (usesBlob()) {
    const { put } = await import("@vercel/blob");
    return (await put(UPLOADS + name, data, { access: "public", contentType: type, addRandomSuffix: true, cacheControlMaxAge: 31536000 })).url;
  }
  if (!storageReady()) throw new Error("Storage is not connected");
  await fs.mkdir(localUploads, { recursive: true });
  const file = `${Date.now().toString(36)}-${name}`;
  await fs.writeFile(path.join(localUploads, file), data);
  return `/media/${file}`;
}
