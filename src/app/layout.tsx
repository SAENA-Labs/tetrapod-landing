import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import { origin } from "@/search/paths";
import "@/fonts.css";
import "ldrs/react/Bouncy.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  applicationName: "TETRAPOD",
  publisher: "Saena Labs Inc.",
  robots: { index: true, follow: true, googleBot: { "max-image-preview": "large" } },
};

export const viewport: Viewport = {
  themeColor: "#F1F1FA",
  colorScheme: "light",
  viewportFit: "cover",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const request = await headers();
  const lang = request.get("x-page-language") === "ko" ? "ko" : "en";
  return (
    <html lang={lang} data-scroll-behavior="smooth">
      <body>
        {process.env.NODE_ENV === "production" && (
          <Script src="/interaction-guard.js" nonce={request.get("x-page-nonce") ?? undefined} strategy="beforeInteractive" />
        )}
        {children}
      </body>
    </html>
  );
}
