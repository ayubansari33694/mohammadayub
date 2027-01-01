import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE as NAME, passwordSet, same, sign, validCookie } from "./auth-token";

export { passwordSet };

/**
 * The admin password lives only in the ADMIN_PASSWORD environment variable, which AYUB sets himself
 * in Vercel. Without it the live admin stays closed. It is never written in code or notes.
 * On this computer (`npm run dev`) the admin opens without a password when none is set.
 */
const DAYS = 30;

export const checkPassword = (pw: string) => passwordSet() && same(pw, process.env.ADMIN_PASSWORD!);

export async function startSession() {
  const exp = String(Math.floor(Date.now() / 1000) + DAYS * 86400);
  (await cookies()).set(NAME, `${exp}.${sign(exp)}`, { httpOnly: true, secure: !!process.env.VERCEL, sameSite: "strict", path: "/", maxAge: DAYS * 86400 });
}

export async function endSession() {
  (await cookies()).delete(NAME);
}

export async function isAuthed(): Promise<boolean> {
  const cookie = (await cookies()).get(NAME)?.value ?? ""; // read first, so nothing here can be prepared at build time
  return validCookie(cookie);
}

/** Changes are accepted only from our own pages. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return req.headers.get("sec-fetch-site") !== "cross-site";
  try {
    return new URL(origin).host === req.headers.get("host");
  } catch {
    return false;
  }
}

/** Shared guard for every admin address. Returns an answer to send back, or null when all is well. */
export async function refuse(req: Request): Promise<Response | null> {
  if (!sameOrigin(req)) return Response.json({ error: "অনুরোধটা এই সাইট থেকে আসেনি।" }, { status: 403 });
  if (!(await isAuthed())) return Response.json({ error: "আবার লগইন করুন।", login: true }, { status: 401 });
  return null;
}
