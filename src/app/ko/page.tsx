import { Landing } from "@/ui/Landing";
import { pageMetadata, StructuredData } from "@/search/metadata";

export const metadata = pageMetadata("ko");

export default function Page() {
  return <><StructuredData lang="ko" /><Landing lang="ko" /></>;
}
