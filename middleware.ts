import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function secretPath(): string | null {
  const raw = (process.env.ADMIN_PATH || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{8,64}$/.test(raw)) return null;
  const reserved = new Set(["admin", "simchas", "occasions", "free", "contact", "videos", "editor", "api", "render", "c"]);
  if (reserved.has(raw)) return null;
  return raw;
}

function quiet(response: NextResponse): NextResponse {
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secret = secretPath();
  const rewritten = request.headers.get("x-admin-desk") === "1";
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (secret && !rewritten) return quiet(new NextResponse("Not found", { status: 404 }));
    return quiet(NextResponse.next());
  }
  if (secret && pathname === `/${secret}`) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    const headers = new Headers(request.headers);
    headers.set("x-admin-desk", "1");
    return quiet(NextResponse.rewrite(url, { request: { headers } }));
  }
  if (pathname.startsWith("/api/admin")) return quiet(NextResponse.next());
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/:path"],
};
