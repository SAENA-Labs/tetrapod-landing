import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  // Only cross-site subresource requests enter this branch. Direct visits and
  // normal crawler fetches have no dependency on a Referer or a bot allowlist.
  if (/^\/(campus|accelerator|photography|fonts|diagrams)\//.test(path)) {
    if (request.headers.get("sec-fetch-site") === "cross-site" &&
        request.headers.get("sec-fetch-mode") !== "navigate") {
      return new NextResponse(null, {status: 403, headers: {"Cache-Control": "private, no-store"}});
    }
    return NextResponse.next();
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const dev = process.env.NODE_ENV === "development";
  const policy = [
    "default-src 'self'",
    "script-src 'self' 'nonce-" + nonce + "'" + (dev ? " 'unsafe-eval'" : ""),
    "script-src-attr 'none'",
    // Three.js, the inline viewer and motion controls set element styles.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "connect-src 'self' blob:" + (dev ? " ws: wss:" : ""),
    "worker-src 'self' blob:",
    "frame-src 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  headers.set("x-page-nonce", nonce);
  headers.set("x-page-language", path === "/ko" || path.startsWith("/ko/") ? "ko" : "en");
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/", "/ko/:path*", "/products/:path*", "/info/:path*",
    {
      source: "/:folder(campus|accelerator|photography|fonts|diagrams)/:path*",
      has: [{ type: "header", key: "sec-fetch-site", value: "cross-site" }],
    },
  ],
};
