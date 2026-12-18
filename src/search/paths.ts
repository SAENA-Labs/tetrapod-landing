import type { Locale } from "@/ui/catalog";

export const origin = "https://www.the-saena.ai";
export const slugs = ["erp-connector", "ax-software", "sllm-mini-box", "gpu-ac"] as const;

export function pathFor(lang: Locale, index?: number) {
  const prefix = lang === "ko" ? "/ko" : "";
  return index === undefined ? prefix || "/" : prefix + "/products/" + slugs[index];
}

export function languages(index?: number) {
  return {
    en: origin + pathFor("en", index),
    ko: origin + pathFor("ko", index),
    "x-default": origin + pathFor("en", index),
  };
}
