import crypto from "node:crypto";

/** The admin cookie's signature. Shared by lib/auth.ts and proxy.ts (next/headers cannot be used in the proxy, so it lives apart). */
export const ADMIN_COOKIE = "ayub_admin";
export const passwordSet = () => !!process.env.ADMIN_PASSWORD;
const openLocally = () => process.env.NODE_ENV === "development" && !passwordSet();
const secret = () => crypto.createHash("sha256").update(`ayub-portfolio-admin:${process.env.AUTH_SECRET ?? ""}:${process.env.ADMIN_PASSWORD ?? ""}`).digest("hex");
export const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("hex");
const hash = (v: string) => crypto.createHash("sha256").update(v).digest();
export const same = (a: string, b: string) => crypto.timingSafeEqual(hash(a), hash(b));

/** Is this cookie really ours, and still in date? */
export function validCookie(cookie = ""): boolean {
  if (openLocally()) return true;
  if (!passwordSet()) return false;
  const [exp, sig] = cookie.split(".");
  if (!/^\d+$/.test(exp ?? "") || Number(exp) < Date.now() / 1000 || !sig) return false;
  return same(sig, sign(exp));
}
