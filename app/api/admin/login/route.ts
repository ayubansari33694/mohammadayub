import { checkPassword, passwordSet, sameOrigin, startSession } from "@/lib/auth";

let failures: number[] = [];

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "অনুরোধটা এই সাইট থেকে আসেনি।" }, { status: 403 });
  if (!passwordSet()) return Response.json({ error: "অ্যাডমিন এখনো চালু হয়নি: Vercel-এ পাসওয়ার্ড বসানো বাকি।" }, { status: 503 });
  const now = Date.now();
  failures = failures.filter((t) => now - t < 15 * 60_000);
  if (failures.length >= 20) return Response.json({ error: "অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।" }, { status: 429 });
  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  await new Promise((r) => setTimeout(r, 700)); // slows down guessing
  if (!checkPassword(String(body.password ?? ""))) {
    failures.push(now);
    return Response.json({ error: "পাসওয়ার্ড ঠিক নয়।" }, { status: 401 });
  }
  await startSession();
  return Response.json({ ok: true });
}
