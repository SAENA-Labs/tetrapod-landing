import { products } from "@/ui/catalog";
import { infoLinks } from "@/ui/company";
import { intro } from "@/search/copy";
import { languages, origin } from "@/search/paths";

export const dynamic = "force-static";

export function GET() {
  const sections = (["en", "ko"] as const).map(lang => [
    "## " + (lang === "ko" ? "테트라포드" : "TETRAPOD"),
    "",
    "- [Saena Labs Inc.](" + languages()[lang] + ") " + intro[lang].description,
    ...products.map((item,i) => "- [" + item.name + "](" + languages(i)[lang] + ") " + item[lang].body),
  ].join("\n"));
  return new Response([
    "# TETRAPOD by Saena Labs Inc.",
    "> Official product descriptions and research scope. Illustrations do not establish performance or availability.",
    ...sections,
    "## Company information",
    infoLinks.map(({title,slug}) => "- [" + title + "](" + origin + "/info/" + slug + ")").join("\n"),
  ].join("\n\n") + "\n", {headers: {"Content-Type":"text/plain; charset=utf-8", "X-Robots-Tag":"noindex"}});
}
