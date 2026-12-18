import { Landing } from "@/ui/Landing";
import { pageMetadata, StructuredData } from "@/search/metadata";

export const metadata = pageMetadata("en");

export default function Page() {
  return <><StructuredData lang="en" /><Landing lang="en" /></>;
}
