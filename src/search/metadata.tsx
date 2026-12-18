import type { Metadata } from "next";
import { headers } from "next/headers";
import { products, type Locale } from "@/ui/catalog";
import { company } from "@/ui/company";
import { images } from "@/ui/content";
import { guides, intro } from "./copy";
import { languages, origin, pathFor } from "./paths";

export function metadataFor(path: string, title: string, description: string, lang: Locale = "en", index?: number): Metadata {
  const url = origin + path;
  const info = path.startsWith("/info/");
  const image = index === undefined ? "trust-crystal" : images[index];
  const alt = index === undefined ? (lang === "en" ? "TETRAPOD in optical glass" : "광학 유리로 감싼 테트라포드") : guides[lang][index].alt;
  const preview = { url: origin + "/photography/" + image + ".webp", alt };
  return {
    title, description,
    alternates: { canonical: url, languages: info ? undefined : languages(index) },
    openGraph: {
      type: "website", siteName: "TETRAPOD", url, title, description,
      locale: lang === "ko" ? "ko_KR" : "en_US",
      images: [preview],
    },
    twitter: { card: "summary_large_image", title, description, images: [preview] },
  };
}

export function pageMetadata(lang: Locale, index?: number) {
  const title = index === undefined ? intro[lang].title
    : products[index].name + " | " + guides[lang][index].heading + " · TETRAPOD";
  const description = index === undefined ? intro[lang].description : products[index][lang].body;
  return metadataFor(pathFor(lang, index), title, description, lang, index);
}

export async function StructuredData({lang, index}: {lang: Locale; index?: number}) {
  const nonce = (await headers()).get("x-page-nonce") ?? undefined;
  const organization = { "@id": origin + "/#organization" };
  const site = { "@id": origin + "/#website" };
  const url = origin + pathFor(lang, index);
  const home = origin + pathFor(lang);
  const profile = index === undefined ? null : products[index];
  const graph: object[] = [
    {
      "@type": "Organization", ...organization, name: company.en.name,
      alternateName: company.ko.name, url: origin + "/",
    },
    {
      "@type": "WebSite", ...site, name: "TETRAPOD", alternateName: "테트라포드",
      url: origin + "/", publisher: organization, inLanguage: ["en", "ko"],
    },
    {
      "@type": "WebPage", "@id": url + "#page", url, inLanguage: lang, isPartOf: site,
      name: pageMetadata(lang,index).title, description: profile?.[lang].body ?? intro[lang].description,
      publisher: organization,
      ...(index === undefined ? {mainEntity: {"@id": home + "#products"}} : {
        about: { "@type": "Thing", name: products[index].name },
        primaryImageOfPage: origin + "/photography/" + images[index] + ".webp",
        breadcrumb: {"@id": url + "#breadcrumb"},
      }),
    },
  ];
  if (index === undefined) {
    graph.push({
      "@type": "ItemList", "@id": home + "#products",
      itemListElement: products.map((product, i) => ({
        "@type": "ListItem", position: i + 1, name: product.name, url: origin + pathFor(lang,i),
      })),
    });
  } else {
    graph.push({
      "@type": "BreadcrumbList", "@id": url + "#breadcrumb",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "TETRAPOD", item: home },
        { "@type": "ListItem", position: 2, name: products[index].name, item: url },
      ],
    });
  }
  const data = JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g, "\\u003c");
  return <script nonce={nonce} type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />;
}
