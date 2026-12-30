import ClientContact from "@/components/ClientContact";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Arigbo Jesse, full-stack software engineer, about a project, collaboration or role — by email or WhatsApp. Usually replies within 24 hours.",
  path: "/contact",
});

export default function ContactPage() {
  // Read when the site is built, so adding the key on Vercel needs a redeploy to take effect
  return <ClientContact direct={Boolean(process.env.RESEND_API_KEY)} />;
}
