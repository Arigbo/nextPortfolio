import ClientAbout from "@/components/ClientAbout";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Arigbo Jesse is a full-stack engineer in Nigeria, open for hire and collabs: what I can build for you and where I've worked.",
  path: "/about",
  type: "profile",
});

export default function AboutPage() {
  return <ClientAbout />;
}
