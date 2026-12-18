import { metadataFor } from "@/search/metadata";
import type { Metadata } from "next";
import PolicyReader from "../PolicyReader";
import { policies } from "../policies";

const policy = policies.privacy;
export const metadata: Metadata = metadataFor(
  "/info/privacy",
  policy.title + " — TETRAPOD",
  policy.intro,
);

export default function Page() {
  return <PolicyReader slug="privacy" />;
}
