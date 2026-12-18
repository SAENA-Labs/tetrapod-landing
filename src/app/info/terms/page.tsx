import { metadataFor } from "@/search/metadata";
import type { Metadata } from "next";
import PolicyReader from "../PolicyReader";
import { policies } from "../policies";

const policy = policies.terms;
export const metadata: Metadata = metadataFor(
  "/info/terms",
  policy.title + " — TETRAPOD",
  policy.intro,
);

export default function Page() {
  return <PolicyReader slug="terms" />;
}
