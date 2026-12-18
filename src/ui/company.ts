export const company = {
  en: {
    name: "Saena Labs Inc.",
    representative: "Edmond Ko",
    address: "Unit 418, Building 102, Dunsan Bora Apartments, 241 Dunsan-ro, Seo-gu, Daejeon, Republic of Korea",
  },
  ko: {
    name: "주식회사 세나",
    representative: "고승한",
    address: "대전광역시 서구 둔산로 241 둔산보라아파트 102동 418호",
  },
} as const;

export const contact = {
  email: "s.h.putrats@the-saena.ai",
  tel: "+821042941083",
  phone: { en: "+82 10-4294-1083", ko: "010-4294-1083" },
} as const;

export const infoLinks = [
  { slug: "status", title: "Service Status" },
  { slug: "trust-and-safety", title: "Trust & Safety" },
  { slug: "terms", title: "Terms of Service" },
  { slug: "privacy", title: "Privacy Policy" },
  { slug: "guidelines", title: "Community Guidelines" },
] as const;
