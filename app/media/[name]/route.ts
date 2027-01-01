import { promises as fs } from "node:fs";
import path from "node:path";
import { localUploads } from "@/lib/content/store";

/** Pictures uploaded while working on this computer. The live site serves them from Vercel Blob instead. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (process.env.VERCEL || !/^[\w-]+\.(jpg|png)$/.test(name)) return new Response("Not found", { status: 404 });
  const data = await fs.readFile(path.join(localUploads, name)).catch(() => null);
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(data), { headers: { "Content-Type": name.endsWith("png") ? "image/png" : "image/jpeg" } });
}
