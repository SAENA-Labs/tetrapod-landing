import type { MetadataRoute } from "next";
import { origin } from "@/search/paths";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      { userAgent: ["GPTBot", "ClaudeBot", "CCBot"], disallow: "/" },
    ],
    sitemap: origin + "/sitemap.xml",
  };
}
