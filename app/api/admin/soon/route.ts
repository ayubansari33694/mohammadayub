import { revalidatePath, revalidateTag } from "next/cache";
import { refuse } from "@/lib/auth";
import { SOON_TAG, storageReady, writeSoon } from "@/lib/soon";

/** The "work in progress" switch. */
export async function POST(req: Request) {
  const no = await refuse(req);
  if (no) return no;
  if (!storageReady()) return Response.json({ error: "সেভ করার জায়গা (Vercel Blob) যুক্ত নেই, তাই সুইচ বদলানো যাচ্ছে না।" }, { status: 503 });
  const { on } = (await req.json().catch(() => ({}))) as { on?: unknown };
  if (typeof on !== "boolean") return Response.json({ error: "তথ্য ঠিকমতো আসেনি, আবার চেষ্টা করুন।" }, { status: 400 });
  try {
    await writeSoon(on);
  } catch (e) {
    console.error("soon switch failed", e);
    return Response.json({ error: "সুইচ বদলায়নি। একটু পরে আবার চেষ্টা করুন।" }, { status: 500 });
  }
  revalidateTag(SOON_TAG, { expire: 0 });
  revalidatePath("/api/status");
  return Response.json({ ok: true, on });
}
