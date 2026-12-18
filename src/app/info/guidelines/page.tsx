import { metadataFor } from "@/search/metadata";
import type { Metadata } from "next";
import PolicyReader from "../PolicyReader";
import { policies } from "../policies";

const policy = policies.guidelines;
export const metadata: Metadata = metadataFor(
  "/info/guidelines",
  policy.title + " — TETRAPOD",
  policy.intro,
);

export default function Page() {
  return <PolicyReader slug="guidelines" />;
}
