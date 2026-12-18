import { Guide, productIndex } from "@/search/Guide";
import { pageMetadata } from "@/search/metadata";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({params}: Props) {
  return pageMetadata("ko", productIndex((await params).slug));
}

export default async function Page({params}: Props) {
  return <Guide lang="ko" index={productIndex((await params).slug)} />;
}
