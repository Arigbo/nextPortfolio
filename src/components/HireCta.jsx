"use client";

import Link from "next/link";
import ProximityText from "@/components/ProximityText";
import CopyEmail from "@/components/CopyEmail";
import { SITE } from "@/lib/site";
import { openResume } from "@/lib/resume";

const WAYS = [
  {
    href: "/contact?for=hire",
    title: "Hire me",
    text: "Full-time or contract, remote. Tell me about the role or the product.",
  },
  {
    href: "/contact?for=collab",
    title: "Collaborate",
    text: "Have an idea, a side project or something open source? Let's build it together.",
  },
];

/** The closing invitation on every page: two big ways in. `#hire` is what the "Open for hire" links point to. */
export default function HireCta() {
  return (
    <section className="hire container" id="hire" aria-label="Hire me or collaborate">
      <p className="hire-cmd mono" data-scramble-line>
        <span className="tk-prompt">❯</span> ./work-with-me
      </p>
      <ProximityText as="h2" className="hire-title" text="Open for hire and collabs." />

      <div className="hire-ways">
        {WAYS.map((w) => (
          <Link key={w.title} href={w.href} className="hire-way">
            <span className="hire-way-title">
              {w.title} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </span>
            <span className="hire-way-text">{w.text}</span>
          </Link>
        ))}
      </div>

      <div className="hire-now">
        <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lg">
          <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Message me on WhatsApp
        </a>
        <CopyEmail />
      </div>

      <p className="hire-note">
        Want to know more first?{" "}
        <a href={SITE.resume} onClick={openResume} className="fact-link">Read my resume</a> or{" "}
        <Link href="/projects" className="fact-link">try my projects</Link>.
      </p>
    </section>
  );
}
