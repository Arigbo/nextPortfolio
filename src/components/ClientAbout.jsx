"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import Tilt from "@/components/Tilt";
import ClientToolkit from "@/components/ClientToolkit";
import { communityCategories } from "@/lib/communityData";
import { SITE, SOCIALS, yearsExp } from "@/lib/site";
import { openResume } from "@/lib/resume";
import DownloadButton from "@/components/DownloadButton";
import HeroDots from "@/components/HeroDots";
import CardSpotlight from "@/components/CardSpotlight";
import { gsap, MQ } from "@/lib/gsap";
import "@/styles/about.scss";

// Add real profile URLs to `links` (e.g. { platform: "X", url: "https://x.com/..." }) and they'll render.
const communities = [
  { name: "GDG Community", links: [] },
  { name: "Ancients",      links: [] },
  { name: "Sui",           links: [] },
  { name: "Codex",         links: [] },
];

const timelineEvents = [
  { year: "2022", title: "First Production App", desc: "Shipped my first real-world full-stack application — a school management system handling 400+ students." },
  { year: "2023", title: "Firebase & Cloud", desc: "Dived deep into Firebase ecosystem — Firestore, Auth, Cloud Functions — building SaaS dashboards for clients." },
  { year: "2024", title: "Open Source & Payments", desc: "Contributed to open source, integrated Stripe and Paystack pipelines, adopted Redis caching for high-traffic APIs." },
  { year: "2025", title: "Senior Engineer", desc: "Leading architecture decisions, mentoring junior devs, and delivering large-scale platforms for startups." },
];

const toolkit = [
  "Next.js", "React", "Node.js", "Firebase", "Supabase", "PostgreSQL",
  "MongoDB", "Redis", "TypeScript", "Stripe", "Paystack", "Resend",
  "Tailwind CSS", "SCSS", "Docker", "Git", "REST APIs", "GraphQL",
];

const SOCIAL_ICONS = { x: "fa-brands fa-x-twitter", linkedin: "fa-brands fa-linkedin-in", facebook: "fa-brands fa-facebook-f", whatsapp: "fa-brands fa-whatsapp", instagram: "fa-brands fa-instagram", discord: "fa-brands fa-discord", telegram: "fa-brands fa-telegram" };

const FACTS = [
  { key: "location", value: SITE.location },
  { key: "experience", value: `${yearsExp}+ years` },
  { key: "education", value: "B.S. Computer Science" },
  { key: "focus", value: "Next.js · Node.js · Cloud" },
  { key: "github", value: "github.com/Arigbo", href: SOCIALS[0].href },
  { key: "email", value: SITE.email, href: `mailto:${SITE.email}` },
];

const shortHash = (year, i) => `${(parseInt(year, 10) * 7919 + i * 104729).toString(16).slice(-7)}`;

export default function ClientAbout() {
  const graph = useRef(null);

  // Journey: the git graph's rail fills as you scroll, lighting each commit as it's reached
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const list = graph.current;
      list.classList.add("is-scrubbed");
      list.querySelectorAll(".graph-item").forEach((item) => {
        gsap.fromTo(
          item,
          { "--fill": 0 },
          {
            "--fill": 1,
            ease: "none",
            scrollTrigger: {
              trigger: item,
              start: "top 62%",
              end: "bottom 62%",
              scrub: 0.4,
              // stays lit once passed; only scrolling back above it turns it off
              onEnter: () => item.classList.add("is-reached"),
              onLeaveBack: () => item.classList.remove("is-reached"),
            },
          }
        );
      });
      return () => list.classList.remove("is-scrubbed");
    });
    return () => mm.revert();
  }, []);

  return (
    <div className="page container about has-dots">
      <HeroDots variant="page" />
      {/* ═══════════ INTRO ═══════════ */}
      <Reveal className="cmd-head">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>cat about.md</p>
          <SplitHeading as="h1" text="About me" />
          <p className="cmd-sub">
            {SITE.role} · Cloud Architect · Community Builder — {yearsExp}+ years crafting scalable systems.
          </p>
        </div>
      </Reveal>

      <div className="intro-grid">
        <Reveal className="window">
          <div className="window-bar">
            <i className="fa-brands fa-markdown tone-blue" aria-hidden="true" />
            <span className="window-title" style={{ textAlign: "left" }}>about.md</span>
          </div>
          <div className="window-body">
            <h2 className="md-h"><span className="md-hash">##</span> whoami</h2>
            <p className="bio">
              I am a passionate and results-driven full-stack software developer dedicated to crafting
              exceptional user experiences and robust, scalable backend systems. With a background in
              computer science, I've spent the last {yearsExp} years building and maintaining web
              applications for both startups and established companies — focusing on clean architecture,
              performance optimisation, and seamless UX.
            </p>

            <h2 className="md-h"><span className="md-hash">##</span> facts</h2>
            <dl className="facts">
              {FACTS.map((f, i) => (
                <div key={f.key} className="fact stagger-item" style={{ "--i": i }}>
                  <dt className="tk-key">{f.key}:</dt>
                  <dd>
                    {f.href ? (
                      <a href={f.href} className="fact-link" data-decode {...(f.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {f.value}
                      </a>
                    ) : (
                      <span className="tk-str" data-decode>{f.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="intro-actions">
              <DownloadButton className="btn btn-primary" />
              <a href={SITE.resume} onClick={openResume} className="btn">
                <i className="fa-solid fa-eye" /> Preview
              </a>
              <Link href="/contact" className="btn">Get in touch</Link>
            </div>
          </div>
        </Reveal>

        <Reveal className="photo-reveal" delay={100}>
          <Tilt className="window photo-window" max={6}>
            <div className="window-bar">
              <i className="fa-regular fa-image tone-purple" aria-hidden="true" />
              <span className="window-title" style={{ textAlign: "left" }}>graduation.jpg</span>
              <span className="window-meta">preview</span>
            </div>
            <div className="photo-frame">
              <Image src="/graduation.jpg" alt="Arigbo Jesse in graduation cap and gown" width={822} height={1024} sizes="(min-width: 1360px) 33vw, (min-width: 900px) 430px, 100vw" priority data-parallax-img />
            </div>
            <p className="photo-caption mono">
              <span className="tk-com">// {SITE.name}, B.S. Computer Science</span>
            </p>
          </Tilt>
        </Reveal>
      </div>

      {/* ═══════════ JOURNEY ═══════════ */}
      <section className="section" id="journey">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>git log --graph --reverse</p>
            <SplitHeading text="My journey" />
          </div>
        </Reveal>

        <Reveal className="window">
          <ol className="window-body graph" ref={graph}>
            {timelineEvents.map((ev, i) => (
              <li key={ev.year} className="graph-item stagger-item" style={{ "--i": i }}>
                <span className="graph-node" aria-hidden="true" />
                <p className="graph-head mono">
                  <span className="tk-str" data-decode>{shortHash(ev.year, i)}</span>{" "}
                  <span className="graph-tag">(tag: <span className="accent">{ev.year}</span>)</span>
                </p>
                <h3 className="graph-title">{ev.title}</h3>
                <p className="graph-desc">{ev.desc}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      {/* ═══════════ TOOLKIT ═══════════ */}
      <section className="section" id="toolkit">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>man toolkit</p>
            <SplitHeading text="Toolkit & philosophy" />
            <p className="cmd-sub">
              A modern, end-to-end stack — clean architecture and performance-first thinking.
              Pick a tool to see what it does and where I've used it.
            </p>
          </div>
        </Reveal>
        <ClientToolkit toolkit={toolkit} />
      </section>

      {/* ═══════════ COMMUNITY ═══════════ */}
      <section className="section" id="community">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>ls ~/community</p>
            <SplitHeading text="Communities" />
            <p className="cmd-sub">
              My journey isn't just about code — it's about people. Photos from events I've attended.
            </p>
          </div>
        </Reveal>

        <div className="dir-grid">
          {communityCategories.map((cat, i) => (
            <Reveal key={cat.id} delay={(i % 3) * 80} className="project-grid-item">
              <Tilt as={Link} href={`/community/${cat.id}`} className="dir-card" data-cursor="Open" max={5}>
                <CardSpotlight>
                <div className="pcard-bar">
                  <i className="fa-solid fa-folder" aria-hidden="true" />
                  <span className="pcard-path">{cat.id}/</span>
                  <span className="dim mono dir-count">{cat.photos.length} photos</span>
                </div>
                <div className="dir-img">
                  <Image src={cat.coverImage} alt="" width={cat.coverSize.width} height={cat.coverSize.height} sizes="(min-width: 1360px) 28vw, (min-width: 1000px) 360px, (min-width: 640px) 50vw, 100vw" data-parallax-img />
                </div>
                <div className="dir-body">
                  <h3><i className={cat.icon} aria-hidden="true" /> {cat.title}</h3>
                  <p>{cat.description}</p>
                  <span className="pcard-cta">open gallery <i className="fa-solid fa-arrow-right" aria-hidden="true" /></span>
                </div>
                </CardSpotlight>
              </Tilt>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══════════ MEMBERSHIPS ═══════════ */}
      <section className="section" id="memberships">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>cat memberships.yml</p>
            <SplitHeading text="Memberships & networks" />
          </div>
        </Reveal>

        <div className="member-grid">
          {communities.map((c, i) => (
            <Reveal key={c.name} delay={i * 70} className="window member">
              <div className="window-body">
                <p className="code">
                  <span className="tk-punc">- </span><span className="tk-key">name</span><span className="tk-punc">: </span>
                  <span className="tk-str" data-decode>{c.name}</span>
                </p>
                {c.links.length > 0 && (
                  <>
                    <p className="code member-links-label">
                      {"  "}<span className="tk-key">links</span><span className="tk-punc">:</span>
                    </p>
                    <div className="member-links">
                      {c.links.map((s) => (
                        <a
                          key={s.platform}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="icon-btn"
                          aria-label={`${c.name} on ${s.platform}`}
                        >
                          <i className={SOCIAL_ICONS[s.platform.toLowerCase()] ?? "fa-solid fa-link"} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
