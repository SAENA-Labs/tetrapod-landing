const isolated = [
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Access-Control-Allow-Origin", value: "https://www.the-saena.ai" },
];
const noIndex = { key: "X-Robots-Tag", value: "noindex" };

/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  async redirects() {
    return [{
      source: "/:path*",
      has: [{ type: "host", value: "tetrapod-landing\\.vercel\\.app" }],
      destination: "https://www.the-saena.ai/:path*",
      permanent: true,
    }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), fullscreen=(self)" },
          { key: "X-Frame-Options", value: "DENY" },
          ...(process.env.VERCEL_ENV === "preview" ? [noIndex] : []),
        ],
      },
      // The atlas needs same-origin frame access for responsive sizing.
      {
        source: "/diagrams/:path*",
        headers: [
          ...isolated, noIndex,
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'none'" },
        ],
      },
      ...["campus", "accelerator", "fonts", "_next/static"].map(folder => ({
        source: "/" + folder + "/:path*", headers: [...isolated, noIndex],
      })),
      { source: "/photography/:path*", headers: [...isolated] },
      { source: "/_next/image", headers: [...isolated] },
      { source: "/interaction-guard.js", headers: [...isolated, noIndex] },
    ];
  },
};

export default config;
