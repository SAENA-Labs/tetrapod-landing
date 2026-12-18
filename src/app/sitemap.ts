import type { MetadataRoute } from "next";
import { infoLinks } from "@/ui/company";
import { origin, languages, slugs } from "@/search/paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const sections = [undefined, ...slugs.map((_, index) => index)];
  const localized = sections.flatMap(index => {
    const variants = languages(index);
    return [variants.en, variants.ko].map(url => ({ url, alternates: { languages: variants } }));
  });
  return [...localized, ...infoLinks.map(({slug}) => ({url: origin + "/info/" + slug}))];
}
