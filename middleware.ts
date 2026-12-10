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

/** Proof that this request was rewritten from the secret path. The key is the path itself, which a visitor of /admin does not know. */
async function deskProof(secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode("simcha-admin-desk"));
  return [...new Uint8Array(sig)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sameText(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const secret = secretPath();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (secret) {
      const proof = await deskProof(secret);
      const given = request.headers.get("x-admin-desk") || "";
      if (!sameText(given, proof)) return quiet(new NextResponse("Not found", { status: 404 }));
    }
    return quiet(NextResponse.next());
  }
  if (secret && pathname === `/${secret}`) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    const headers = new Headers(request.headers);
    headers.set("x-admin-desk", await deskProof(secret));
    return quiet(NextResponse.rewrite(url, { request: { headers } }));
  }
  if (pathname.startsWith("/api/admin")) return quiet(NextResponse.next());
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*", "/:path"],
};
