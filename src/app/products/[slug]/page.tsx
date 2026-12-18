import { Guide, productIndex } from "@/search/Guide";
import { pageMetadata } from "@/search/metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({params}: Props) {
  return pageMetadata("en", productIndex((await params).slug));
}

export default async function Page({params}: Props) {
  return <Guide lang="en" index={productIndex((await params).slug)} />;
}
