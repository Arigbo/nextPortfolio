"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import Tilt from "@/components/Tilt";
import { communityCategories } from "@/lib/communityData";
import { techMap } from "@/lib/projectsData";
import { SITE, SOCIALS } from "@/lib/site";
import { openResume } from "@/lib/resume";
import DownloadButton from "@/components/DownloadButton";
import CopyEmail from "@/components/CopyEmail";
import HeroDots from "@/components/HeroDots";
import CardSpotlight from "@/components/CardSpotlight";
import { gsap, MQ } from "@/lib/gsap";
import "@/styles/about.scss";

// What I can do, each backed by a product that shows it. Keep every line checkable.
const skills = [
  {
    title: "Complete products",
    icon: "fa-solid fa-layer-group",
    text: "I take an idea to a live product: database, access rules, API, screens and deployment.",
    tags: ["next.js", "typescript", "firebase"],
    proof: { label: "Agunwami Enterprise", href: "https://agunwamienterprise.com" },
  },
  {
    title: "Payments and payouts",
    icon: "fa-solid fa-credit-card",
    text: "Checkout for customers and payouts to sellers. On Lodger, students pay rent and landlords get paid.",
    tags: ["stripe", "stripe connect", "webhooks"],
    proof: { label: "Lodger", href: "/projects/lodger" },
  },
  {
    title: "Chat, video and voice calls",
    icon: "fa-solid fa-video",
    text: "Calls that ring with no tab open, keep going when a phone user switches away, and can be recorded.",
    tags: ["livekit", "web push", "firebase"],
    proof: { label: "Agunwami Enterprise", href: "https://agunwamienterprise.com" },
  },
  {
    title: "Useful AI features",
    icon: "fa-solid fa-wand-magic-sparkles",
    text: "Call notes that list decisions and action items, marking against a rubric, and photo checks on Lodger listings.",
    tags: ["claude api", "gemini"],
    proof: { label: "Agunwami Enterprise", href: "https://agunwamienterprise.com" },
  },
  {
    title: "Private data, kept private",
    icon: "fa-solid fa-user-shield",
    text: "Separate portals and permissions for each kind of user. On CareKey, patients choose which doctors see their records.",
    tags: ["firestore rules", "vitest"],
    proof: { label: "CareKey", href: "/projects/carekey" },
  },
  {
    title: "Apps that work offline",
    icon: "fa-solid fa-mobile-screen",
    text: "Web apps people can install on a phone, open without a connection and get alerts from.",
    tags: ["pwa", "tanstack query", "tailwind css"],
    proof: { label: "Weather App", href: "/projects/weather-app" },
  },
];

// What I've worked on, newest first. Describe the work and who it's for: no titles or rankings.
const chapters = [
  {
    dates: "Sep 2025 – present",
    org: "Agunwami Enterprise",
    href: "https://agunwamienterprise.com",
    title: "One place for a company to work",
    story: [
      "I build the app the company's staff work in: chat, video and voice calls, documents, e-signatures, tasks, time tracking and approvals. After a call, it can list the decisions and what needs doing next.",
      "I started on its learning platform, with the course and community pages. I also work on a text editor other React projects can use, a handbook for developers, and Letterwell, an email platform for small businesses that's still being built.",
    ],
    built: [
      { name: "Company site and staff platform", image: "/work/agunwami.webp", href: "https://agunwamienterprise.com" },
      { name: "Agunwami Text Editor", image: "/work/text-editor.webp", href: "https://agunwamienterprise.com/text-editor" },
      { name: "Engineering handbook", image: "/work/handbook.webp", href: "https://handboook.web.app/" },
    ],
    tools: ["Next.js", "TypeScript", "Firebase", "LiveKit", "Claude API", "Node.js", "PostgreSQL", "Docker"],
  },
  {
    dates: "2026",
    org: "Omegtric Technologies",
    href: "https://www.omegtric.com/product",
    title: "Tools for institutions",
    story: [
      "Omegtric makes SkillsBridge, a platform institutions use to manage learning and track progress. I built admin pages for it, connected them to the API and made them work on phones.",
    ],
    built: [{ name: "SkillsBridge", image: "/work/skillsbridge.webp", href: "https://www.omegtric.com/product" }],
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit", "TanStack Query"],
  },
  {
    dates: "2023 – present",
    org: "Web apps",
    title: "Apps you can open and try",
    story: [
      "I built Lodger, where students find and pay for housing, and a weather app that works offline and sends alerts. I'm also building CareKey, where patients choose which doctors see their records.",
    ],
    built: [
      { name: "Lodger", image: "/lodger-home.webp", href: "/projects/lodger" },
      { name: "CareKey", image: "/carekey.png", href: "/projects/carekey" },
      { name: "Weather App", image: "/weather-app.png", href: "/projects/weather-app" },
    ],
    tools: ["Next.js", "TypeScript", "Firebase", "Stripe", "Redis", "Tailwind CSS"],
  },
  {
    dates: "2022",
    org: "Ububa Technology",
    href: "https://ububa.org",
    title: "A company website, with a team",
    story: [
      "I was an intern, working with other developers on the website for Ralonick, a construction and oil and gas services company. I worked on the home, about and project pages.",
    ],
    built: [{ name: "Ralonick website", image: "/ralonic.png", href: "/projects/ralonick" }],
    tools: ["Next.js", "TypeScript", "SCSS"],
  },
  {
    dates: "May 2022",
    title: "Where it started",
    story: ["I opened a GitHub account and pushed my first pages, in HTML and CSS."],
    tools: ["HTML5", "CSS3"],
  },
];

// What someone needs to know before getting in touch
const FACTS = [
  { label: "open to", value: "Full-time or contract", note: "and collabs" },
  { label: "works with", value: "Next.js and Node.js", note: "TypeScript, Firebase, PostgreSQL" },
  { label: "based in", value: "Rivers State", note: "Nigeria, working remotely" },
  { label: "studied", value: "Computer Science", note: "University of Port Harcourt" },
];

export default function ClientAbout() {
  const graph = useRef(null);

  // Work story: the git graph's rail fills as you scroll, lighting each commit as it's reached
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
      <div className="about-hero">
        <Reveal className="about-lead">
          <a href="#hire" className="open-link">
            Open for hire and collabs <i className="fa-solid fa-arrow-down" aria-hidden="true" />
          </a>
          <p className="about-cmd mono"><span className="tk-prompt">❯</span> cat about.md</p>
          <SplitHeading as="h1" text="Hi, I'm Jesse" />
          <p className="about-statement">
            I'm a full-stack engineer. I turn ideas into web apps people can use.
          </p>
          <p className="bio">
            I can take care of the whole app: the design, the screens, the database, sign-in, payments
            and putting it online. I also love to collaborate.
          </p>
          <p className="bio">
            I learned by building real things and putting them online. That's still how I work.
          </p>

          <div className="intro-actions">
            <Link href="/contact?for=hire" className="btn btn-primary btn-lg" data-magnetic>
              Hire me <i className="fa-solid fa-arrow-right" />
            </Link>
            <a href={SITE.resume} onClick={openResume} className="btn btn-lg">
              <i className="fa-solid fa-eye" /> View resume
            </a>
            <DownloadButton className="btn btn-ghost btn-lg hide-phone" label="Download" />
          </div>
          <div className="about-contact mono">
            <CopyEmail />
            {SOCIALS.slice(0, 2).map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="fact-link">
                <i className={l.icon} aria-hidden="true" /> {l.label}
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={100}>
          <Tilt as="figure" className="about-photo" max={6}>
            <div className="photo-frame">
              <Image src="/jesse-devfest.webp" alt="Arigbo Jesse at DevFest Port Harcourt 2025" width={1000} height={1250} sizes="(min-width: 1360px) 36vw, (min-width: 900px) 430px, 100vw" priority data-parallax-img />
            </div>
            <figcaption>At DevFest Port Harcourt, 2025</figcaption>
          </Tilt>
        </Reveal>
      </div>

      <Reveal as="dl" className="about-facts" aria-label="Quick facts">
        {FACTS.map((f, i) => (
          <div key={f.label} className="about-fact stagger-item" style={{ "--i": i }}>
            <dt>{f.label}</dt>
            <dd>
              <strong>{f.value}</strong>
              <span>{f.note}</span>
            </dd>
          </div>
        ))}
      </Reveal>

      {/* ═══════════ WHAT I CAN DO ═══════════ */}
      <section className="section" id="skills">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>ls ./what-i-can-do</p>
            <SplitHeading text="What I can do for you" />
            <p className="cmd-sub">Pick one, or tell me about something else.</p>
          </div>
          <Link href="/contact?for=project" className="text-link">
            Tell me what you need <i className="fa-solid fa-arrow-right" />
          </Link>
        </Reveal>

        <div className="skill-grid">
          {skills.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 80} className="window skill">
              <div className="window-body skill-body">
                <h3 className="skill-title"><i className={s.icon} aria-hidden="true" /> {s.title}</h3>
                <p className="skill-text">{s.text}</p>
                <div className="tags">
                  {s.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </div>
                {s.proof && (
                  <p className="skill-proof mono">
                    <span className="dim">seen in </span>
                    {s.proof.href.startsWith("/") ? (
                      <Link href={s.proof.href} className="fact-link">{s.proof.label}</Link>
                    ) : (
                      <a href={s.proof.href} target="_blank" rel="noopener noreferrer" className="fact-link">{s.proof.label}</a>
                    )}
                  </p>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══════════ WHERE I'VE WORKED ═══════════ */}
      <section className="section" id="experience">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>git log --graph --author=jesse</p>
            <SplitHeading text="Where I've worked" />
            <p className="cmd-sub">What I worked on at each place, newest first.</p>
          </div>
          <Link href="/projects" className="text-link">
            All my projects <i className="fa-solid fa-arrow-right" />
          </Link>
        </Reveal>

        <ol className="graph" ref={graph}>
          {chapters.map((c) => (
            <li key={c.title} className="graph-item">
              <span className="graph-node" aria-hidden="true" />
              <Reveal className="chapter">
                <div className="chapter-meta">
                  <p className="chapter-dates mono">{c.dates}</p>
                  {c.org && (
                    <p className="chapter-org">
                      {c.href ? (
                        <a href={c.href} target="_blank" rel="noopener noreferrer" className="fact-link">{c.org}</a>
                      ) : c.org}
                    </p>
                  )}
                </div>

                <div className="chapter-body">
                  <h3 className="chapter-title">{c.title}</h3>
                  {c.story.map((p) => <p key={p} className="chapter-text">{p}</p>)}

                  {c.built && (
                    <ul className={`shots ${c.built.length === 1 ? "shots-one" : ""}`} aria-label="What I built">
                      {c.built.map((b) => (
                        <li key={b.name}>
                          <Tilt
                            as={b.href.startsWith("/") ? Link : "a"}
                            href={b.href}
                            {...(b.href.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                            className="shot"
                            data-cursor="Open"
                            max={5}
                          >
                            <span className="shot-img">
                              <Image src={b.image} alt="" fill sizes="(min-width: 1000px) 24vw, (min-width: 640px) 45vw, 90vw" />
                            </span>
                            <span className="shot-name">
                              {b.name} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                            </span>
                          </Tilt>
                        </li>
                      ))}
                    </ul>
                  )}

                  <ul className="chapter-tools" aria-label="Tools used">
                    {c.tools.map((t) => {
                      const logo = techMap[t.toLowerCase()];
                      return (
                        <li key={t}>
                          {logo && <img src={logo} alt="" width={16} height={16} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                          {t}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ═══════════ COMMUNITY ═══════════ */}
      <section className="section" id="community">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>ls ~/community</p>
            <SplitHeading text="Community" />
            <p className="cmd-sub">
              Meeting other developers in Port Harcourt. Photos from events I've attended.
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
    </div>
  );
}
