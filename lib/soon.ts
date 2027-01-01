import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { unstable_cache } from "next/cache";

/**
 * State of the "website is under development" switch.
 * Live: one small file in the project's public Vercel Blob store. On this computer: .local-data/ (not in Git).
 * Every change writes a NEW file whose name carries the state, so a stale CDN copy can never be read.
 */
const DIR = "portfolio/soon/";
const LOCAL = path.join(process.cwd(), ".local-data", "soon");
/** Nobody has touched the switch yet → visitors see the page (AYUB, 2027-01-01). */
const DEFAULT_ON = true;
const onVercel = () => !!process.env.VERCEL;
export const usesBlob = () => !!(process.env.BLOB_READ_WRITE_TOKEN || (onVercel() && process.env.BLOB_STORE_ID));
export const storageReady = () => usesBlob() || !onVercel();

async function files(): Promise<{ name: string; url: string }[]> {
  if (usesBlob()) {
    const { list } = await import("@vercel/blob");
    return (await list({ prefix: DIR, limit: 1000 })).blobs.map((b) => ({ name: b.pathname.slice(DIR.length), url: b.url }));
  }
  if (onVercel()) return [];
  return (await fs.readdir(LOCAL).catch(() => [] as string[])).map((n) => ({ name: n, url: path.join(LOCAL, n) }));
}

export async function readSoon(): Promise<boolean> {
  const last = (await files()).map((f) => f.name).filter((n) => /~(on|off)\.json$/.test(n)).sort().pop();
  return last ? last.endsWith("~on.json") : DEFAULT_ON;
}

export async function writeSoon(on: boolean): Promise<void> {
  if (!storageReady()) throw new Error("Storage is not connected");
  const old = await files();
  const name = `${new Date().toISOString().replace(/[:.]/g, "-")}~${on ? "on" : "off"}.json`;
  const body = JSON.stringify({ on });
  if (usesBlob()) {
    const { put, del } = await import("@vercel/blob");
    await put(DIR + name, body, { access: "public", contentType: "application/json", addRandomSuffix: false });
    if (old.length) await del(old.map((f) => f.url)).catch(() => {});
    return;
  }
  await fs.mkdir(LOCAL, { recursive: true });
  await fs.writeFile(path.join(LOCAL, name), body);
  await Promise.all(old.map((f) => fs.unlink(f.url).catch(() => {})));
}

export const SOON_TAG = "site-soon";
/** Cached until the switch is pressed. The deployment id keeps an old deployment"s answer out of a new one. */
export const getSoon = unstable_cache(readSoon, ["portfolio-soon", process.env.VERCEL_DEPLOYMENT_ID ?? "local"], { tags: [SOON_TAG] });
