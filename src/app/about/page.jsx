import ClientAbout from "@/components/ClientAbout";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "Arigbo Jesse is a full-stack engineer in Nigeria and Technical Lead at Agunwami Enterprise, open for hire: where I've worked, what I can build for you and my journey since 2022.",
  path: "/about",
  type: "profile",
});

export default function AboutPage() {
  return <ClientAbout />;
}
