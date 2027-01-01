import { refuse } from "@/lib/auth";
import { writeUpload } from "@/lib/content/store";
import { storageReady } from "@/lib/soon";

/** One picture, already made smaller in the browser. Only real JPEG and PNG files are kept. */
export async function POST(req: Request) {
  const no = await refuse(req);
  if (no) return no;
  if (!storageReady()) return Response.json({ error: "সেভ করার জায়গা (Vercel Blob) যুক্ত নেই।" }, { status: 503 });
  if (Number(req.headers.get("content-length")) > 4_300_000) return Response.json({ error: "ছবিটা বেশি বড়। ৪ MB-এর ছোট ছবি দিন।" }, { status: 413 });
  const data = Buffer.from(await req.arrayBuffer());
  const png = data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const jpg = data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
  if (!png && !jpg) return Response.json({ error: "শুধু ছবি (JPG, PNG বা WebP) দেওয়া যাবে।" }, { status: 400 });
  if (data.length > 4_300_000) return Response.json({ error: "ছবিটা বেশি বড়। ৪ MB-এর ছোট ছবি দিন।" }, { status: 413 });
  try {
    return Response.json({ url: await writeUpload(`picture.${png ? "png" : "jpg"}`, data, png ? "image/png" : "image/jpeg") });
  } catch (e) {
    console.error("upload failed", e);
    return Response.json({ error: "ছবিটা আপলোড হয়নি। আবার চেষ্টা করুন।" }, { status: 500 });
  }
}
