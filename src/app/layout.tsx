import type { Metadata, Viewport } from "next";
import { company } from "@/ui/company";
import "@/fonts.css";
import "ldrs/react/Bouncy.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "TETRAPOD — Enterprise AI by " + company.en.name,
  description:
    "Explore TETRAPOD, from ERP connections and AI workflows to local language models and GPU infrastructure.",
};

export const viewport: Viewport = {
  themeColor: "#F1F1FA",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
