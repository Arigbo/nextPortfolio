"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import Tilt from "@/components/Tilt";
import { communityCategories } from "@/lib/communityData";
import { techMap } from "@/lib/projectsData";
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

const SOCIAL_ICONS = { x: "fa-brands fa-x-twitter", linkedin: "fa-brands fa-linkedin-in", facebook: "fa-brands fa-facebook-f", whatsapp: "fa-brands fa-whatsapp", instagram: "fa-brands fa-instagram", discord: "fa-brands fa-discord", telegram: "fa-brands fa-telegram" };

// My working life as a story, newest chapter first. Keep every line checkable.
const chapters = [
  {
    dates: "May 2026 – present",
    current: true,
    role: "Technical Lead",
    org: "Agunwami Enterprise",
    href: "https://agunwamienterprise.com",
    title: "Asked to lead the team",
    story: [
      "Eight months after I joined, the company put me in charge of its developers. Since then I've built the platform its staff work in: chat, video and voice calls, documents, e-signatures, tasks, time tracking and approvals, all in one place.",
      "I added AI that turns a call into decisions and action items, made a text editor other React projects can use, and wrote the handbook the team works from. I mentor three engineers, and I'm now building Letterwell, an email platform for small businesses.",
    ],
    built: [
      { name: "Company site and staff platform", image: "/work/agunwami.webp", href: "https://agunwamienterprise.com" },
      { name: "Agunwami Text Editor", image: "/work/text-editor.webp", href: "https://agunwamienterprise.com/text-editor" },
      { name: "Engineering handbook", image: "/work/handbook.webp", href: "https://handboook.web.app/" },
    ],
    tools: ["Next.js", "TypeScript", "Firebase", "LiveKit", "Claude API", "Node.js", "PostgreSQL", "Docker"],
  },
  {
    dates: "Sep 2025 – May 2026",
    role: "Full-Stack Developer",
    org: "Agunwami Enterprise",
    href: "https://agunwamienterprise.com",
    title: "Joining Agunwami",
    story: [
      "I came in to work on the company's learning platform. I built its course, learning path and community pages, with light and dark themes and layouts that hold up on a phone.",
    ],
    tools: ["Next.js", "TypeScript", "SCSS", "Tailwind CSS"],
  },
  {
    dates: "2026",
    role: "Frontend Engineer",
    org: "Omegtric Technologies",
    href: "https://www.omegtric.com/product",
    title: "Tools for institutions",
    story: [
      "Omegtric makes SkillsBridge, a platform institutions use to manage learning and track progress. I built admin pages for it, connected them to the API and made them work on phones, in a team with code reviews and weekly stand-ups.",
    ],
    built: [{ name: "SkillsBridge", image: "/work/skillsbridge.webp", href: "https://www.omegtric.com/product" }],
    tools: ["Next.js", "TypeScript", "Tailwind CSS", "Redux Toolkit", "TanStack Query"],
  },
  {
    dates: "2023 – present",
    role: "Solo Developer",
    org: "My own products",
    title: "Building on my own",
    story: [
      "I taught myself by building. First a portfolio in plain HTML, CSS and JavaScript, then websites for Harishi Wine and Ancients. In 2025 I moved to TypeScript and Next.js, and the ideas got bigger.",
      "Lodger lets students find and pay for housing. CareKey lets patients choose which doctors see their records. My weather app works offline and sends alerts. I designed, built and launched each one myself.",
    ],
    built: [
      { name: "Lodger", image: "/lodger.png", href: "/projects/lodger" },
      { name: "CareKey", image: "/carekey.png", href: "/projects/carekey" },
      { name: "Weather App", image: "/weather-app.png", href: "/projects/weather-app" },
    ],
    tools: ["Next.js", "TypeScript", "Firebase", "Stripe", "Redis", "Tailwind CSS"],
  },
  {
    dates: "2022",
    role: "Frontend Developer Intern",
    org: "Ububa Technology",
    href: "https://ububa.org",
    title: "My first team",
    story: [
      "Three months after opening my GitHub account I was an intern in Port Harcourt, building a real company's website with other developers. I worked on the home, about and project pages for Ralonick, a construction and oil and gas services company, and learned to ship through branches and pull requests.",
    ],
    built: [{ name: "Ralonick website", image: "/ralonic.png", href: "/projects/ralonick" }],
    tools: ["Next.js", "TypeScript", "SCSS"],
  },
  {
    dates: "9 May 2022",
    title: "Where it started",
    story: ["I opened a GitHub account and pushed my first pages, in HTML and CSS."],
    tools: ["HTML5", "CSS3"],
  },
];

const FACTS = [
  { key: "status", value: "open for hire" },
  { key: "currently", value: "Technical Lead, Agunwami Enterprise" },
  { key: "location", value: SITE.location },
  { key: "experience", value: `${yearsExp}+ years` },
  { key: "education", value: "B.S. Computer Science" },
  { key: "focus", value: "Next.js · Node.js · Cloud" },
  { key: "github", value: "github.com/Arigbo", href: SOCIALS[0].href },
  { key: "email", value: SITE.email, href: `mailto:${SITE.email}` },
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
      <Reveal className="cmd-head">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>cat about.md</p>
          <SplitHeading as="h1" text="About me" />
          <p className="cmd-sub">
            Full-stack engineer and technical lead with {yearsExp}+ years of building web products end to end.
          </p>
          <p className="status live pulse about-open">Open for hire: full-time or contract, remote</p>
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
              I'm a full-stack engineer who takes products from a first idea to something people use
              every day: the data model, the access rules, the API and the interface.
            </p>
            <p className="bio">
              I joined Agunwami Enterprise as a Full-Stack Developer in September 2025 and became its
              Technical Lead in May 2026. I built the staff
              platform: chat, video calls, documents, approvals and AI call notes in one place. I also
              mentor three engineers and wrote the team's engineering handbook.
            </p>
            <p className="bio bio-hire">
              I'm open for hire. If you need someone who can own a feature from the database to the
              last pixel, and keep it working after launch, let's talk.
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
              <Link href="/contact" className="btn btn-primary" data-magnetic>
                Hire me <i className="fa-solid fa-arrow-right" />
              </Link>
              <DownloadButton className="btn" />
              <a href={SITE.resume} onClick={openResume} className="btn">
                <i className="fa-solid fa-eye" /> Preview
              </a>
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

      {/* ═══════════ WHERE I'VE WORKED ═══════════ */}
      <section className="section" id="experience">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>git log --graph --author=jesse</p>
            <SplitHeading text="Where I've worked" />
            <p className="cmd-sub">From my first pages in 2022 to leading a team in 2026, newest first.</p>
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
                  {c.role && <p className="chapter-role">{c.role}</p>}
                  {c.org && (
                    <p className="chapter-org">
                      {c.href ? (
                        <a href={c.href} target="_blank" rel="noopener noreferrer" className="fact-link">{c.org}</a>
                      ) : c.org}
                    </p>
                  )}
                  {c.current && <p className="status live">current role</p>}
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

      {/* ═══════════ WHAT I CAN DO ═══════════ */}
      <section className="section" id="skills">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>ls ./what-i-can-do</p>
            <SplitHeading text="What I can do for you" />
            <p className="cmd-sub">Each of these comes from a product I've built.</p>
          </div>
          <Link href="/contact" className="text-link">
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
