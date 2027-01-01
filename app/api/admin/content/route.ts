import { revalidatePath, revalidateTag } from "next/cache";
import { refuse } from "@/lib/auth";
import { difference, merge, type Content, type Stored } from "@/lib/content/shape";
import { CONTENT_TAG, listVersions, readNamed, readStored, writeStored } from "@/lib/content/store";
import { storageReady } from "@/lib/soon";

/** Saves the site's text, projects, pictures and contact details ({ base, content }), or goes back to an earlier save ({ base, restore }). */
export async function POST(req: Request) {
  const no = await refuse(req);
  if (no) return no;
  if (!storageReady()) return Response.json({ error: "সেভ করার জায়গা (Vercel Blob) যুক্ত নেই।" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { base?: unknown; content?: Partial<Content>; restore?: unknown } | null;
  if (!body || (typeof body.restore !== "string" && typeof body.content !== "object")) return Response.json({ error: "তথ্য ঠিকমতো আসেনি, আবার চেষ্টা করুন।" }, { status: 400 });
  try {
    const now = await readStored();
    if ((now?.updated ?? "") !== (body.base ?? "")) return Response.json({ error: "অন্য কোনো ট্যাব বা ফোন থেকে এর মধ্যে সেভ হয়েছে। পেজটা আবার খুলে তারপর বদলান।" }, { status: 409 });
    const updated = new Date().toISOString();
    let next: Content;
    if (typeof body.restore === "string") {
      const old = await readNamed(body.restore);
      if (!old) return Response.json({ error: "ওই সংস্করণটা আর নেই।" }, { status: 404 });
      next = merge(old);
    } else {
      // the browser sends the full content; it goes through the same filter as everything that is read
      const c = body.content!;
      const list = Array.isArray(c.projects) ? c.projects : [];
      next = merge({ ...(c as object), updated, projects: Object.fromEntries(list.filter((p) => p && typeof p.slug === "string").map((p) => [p.slug, p])) } as Stored);
    }
    await writeStored(difference(next, updated));
    revalidateTag(CONTENT_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    return Response.json({ ok: true, updated, content: next, versions: await listVersions() });
  } catch (e) {
    console.error("content save failed", e);
    return Response.json({ error: "সেভ হয়নি। একটু পরে আবার চেষ্টা করুন; আপনার লেখা এই পেজেই আছে।" }, { status: 500 });
  }
}
