import type { Metadata } from "next";
import PolicyReader from "../PolicyReader";
import { policies } from "../policies";

const policy = policies.guidelines;
export const metadata: Metadata = {
  title: policy.title + " — TETRAPOD",
  description: policy.intro,
};

export default function Page() {
  return <PolicyReader slug="guidelines" />;
}
