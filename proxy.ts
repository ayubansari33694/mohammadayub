import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, validCookie } from "@/lib/auth-token";

/**
 * The "under development" switch (/admin). Its state comes from /api/status, a cached answer that is
 * renewed the moment the switch is pressed. If it cannot be read, the last known state stays.
 */
let seen = { on: false, at: 0 };
async function closed(origin: string, fresh = false): Promise<boolean> {
  if (!fresh && Date.now() - seen.at < 3000) return seen.on;
  try {
    const res = await fetch(`${origin}/api/status`, { cache: "no-store", signal: AbortSignal.timeout(2500) });
    if (res.ok) seen = { on: (await res.json()).soon === true, at: Date.now() };
  } catch {
    /* keep the last known state */
  }
  return seen.on;
}

/**
 * English is the default and lives at the root (/, /work/…).
 * Bengali and Arabic live under /bn and /ar.
 * Internally every page sits under app/[lang], so root URLs are rewritten to /en/…,
 * and anyone typing /en/… is redirected to the clean root URL.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // a signed-in admin always sees the real site, except through "see it as a visitor" in the admin (/?visitor)
  const asVisitor = request.nextUrl.searchParams.has("visitor");
  if ((asVisitor || !validCookie(request.cookies.get(ADMIN_COOKIE)?.value)) && (await closed(request.nextUrl.origin, asVisitor))) {
    return NextResponse.rewrite(new URL("/api/soon", request.url));
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }
  if (pathname === "/bn" || pathname.startsWith("/bn/") || pathname === "/ar" || pathname.startsWith("/ar/")) {
    return NextResponse.next();
  }
  const url = request.nextUrl.clone();
  url.pathname = `/en${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // skip Next internals, the API, the admin, metadata files and anything with a file extension
  matcher: ["/((?!_next|api/|admin$|admin/|icon|apple-icon|manifest|robots|sitemap|.*\\..*).*)"],
};
