"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import Tilt from "@/components/Tilt";
import HeroStack from "@/components/HeroStack";
import ProjectShowcase from "@/components/ProjectShowcase";
import ScrollStatement from "@/components/ScrollStatement";
import HeroDots from "@/components/HeroDots";
import VariableProximity from "@/components/reactbits/VariableProximity";
import { gsap, ScrollTrigger, MQ } from "@/lib/gsap";
import { allProjects, techStackData } from "@/lib/projectsData";
import { SITE } from "@/lib/site";
import { openResume } from "@/lib/resume";
import "@/styles/home.scss";

// The hero's 3D stack holds four cards; the first starts at the front
const HERO_STACK = ["evolve", "quickdriverscard", "carekey", "lodger"];

// The projects in the home page row, best first. Prefer ones whose site allows a live preview
const PICKS = [
  ["lodger", "Students find, book and pay for housing near campus. Landlords manage leases, tenants and payouts."],
  ["quickdriverscard", "Driver ID cards with a QR code you scan to check vehicle documents. I'm still working on this one."],
  ["evolve", "Tech courses for beginners. Read a lesson, pass a short test, then build something."],
  ["ralonick", "The website of a Nigerian construction and oil and gas services company."],
];

// What I can do for someone, in plain words. Say what they get, not how good I am.
const HELP = [
  {
    title: "Build something new",
    text: "Bring an idea. I can design it, build the screens and the database behind them, and put it online.",
    link: "See an example",
    href: "/projects/lodger",
  },
  {
    title: "Add to what you have",
    text: "Payments, sign-in, chat, video calls, AI or offline use, added to an app you already run.",
    link: "See what I can add",
    href: "/about#skills",
  },
  {
    title: "Make it easier to use",
    text: "Clearer pages that load well and work on phones, tablets and big screens, in light or dark.",
    link: "Tell me what's not working",
    href: "/contact?for=project",
  },
];

// What the projects on this site actually are — the hero cycles through them
const BUILDS = ["student-housing marketplaces", "patient health-record platforms", "driver verification cards", "company websites"];

function useTypewriter(words, speed = 70, pause = 1800) {
  const [text, setText] = useState(words[0]);
  const [wordIdx, setWordIdx] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [started, setStarted] = useState(false);

  // Start with the first phrase fully typed (good for SSR), then begin cycling
  useEffect(() => {
    const t = setTimeout(() => { setStarted(true); setIsDeleting(true); }, 3200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!started) return;
    const current = words[wordIdx % words.length];
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        const next = current.slice(0, text.length + 1);
        setText(next);
        if (next === current) setTimeout(() => setIsDeleting(true), pause);
      } else {
        const next = current.slice(0, text.length - 1);
        setText(next);
        if (next === "") { setIsDeleting(false); setWordIdx((i) => i + 1); }
      }
    }, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [text, isDeleting, wordIdx, words, speed, pause, started]);

  return text;
}

export default function ClientHome() {
  const building = useTypewriter(BUILDS);
  // Projects visitors can open and see: they power the 3D hero
  const showcase = allProjects.filter((p) => p.link && p.imageUrl);
  const picks = PICKS.map(([slug, line]) => ({ project: allProjects.find((p) => p.slug === slug), line }));
  const totalTech = techStackData.frontend.length + techStackData.backend.length + techStackData.extra.length;
  const home = useRef(null);
  const title = useRef(null);

  // Scroll scenes: hero exit + marquee that reacts to scroll speed
  useEffect(() => {
    const root = home.current;
    const mm = gsap.matchMedia();

    mm.add(MQ.motion, () => {
      // Leaving the hero: copy lifts and fades, the 3D stack fans apart in depth
      const hero = root.querySelector(".hero");
      const exit = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
      gsap.to(root.querySelector(".hero-copy"), { yPercent: -18, opacity: 0.15, ease: "none", scrollTrigger: exit });
      gsap.to(root.querySelector(".stack3d"), { "--spread": 1, ease: "none", scrollTrigger: exit });

      // Marquee: steady loop that speeds up (and follows direction) with scroll velocity
      root.querySelector(".marquee-wrap").classList.add("is-js");
      const loops = gsap.utils.toArray(".marquee", root).map((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: i % 2 ? 56 : 48, ease: "none", repeat: -1 })
      );
      let settle;
      const speed = ScrollTrigger.create({
        trigger: root.querySelector("#stack"),
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity() / 250;
          const boost = gsap.utils.clamp(-6, 6, v) || 0;
          loops.forEach((l) => l.timeScale(1 + Math.abs(boost)));
          settle?.kill();
          settle = gsap.to(loops, { timeScale: 1, duration: 1.2, ease: "power2.out", delay: 0.05 });
        },
      });

      return () => {
        speed.kill();
        root.querySelector(".marquee-wrap")?.classList.remove("is-js");
      };
    });

    // Stack chips act like a dock: the ones nearest the pointer rise and grow,
    // and the rows slow down while you're looking
    mm.add(`${MQ.desktop} and (hover: hover) and (pointer: fine)`, () => {
      const wrap = root.querySelector(".marquee-wrap");
      const loops = gsap.getTweensOf(gsap.utils.toArray(".marquee", root));
      const chips = gsap.utils.toArray(".tech-chip", wrap);
      const quick = (c, prop) => gsap.quickTo(c, prop, { duration: 0.4, ease: "power3.out" });
      const to = chips.map((c) => {
        const sx = quick(c, "scaleX");
        const sy = quick(c, "scaleY");
        return { s: (v) => (sx(v), sy(v)), y: quick(c, "y") };
      });
      const pointer = { x: 0, y: 0, in: false };
      const RANGE = 170;
      const tick = () => {
        chips.forEach((c, i) => {
          const r = c.getBoundingClientRect();
          if (r.right < -50 || r.left > innerWidth + 50) return;
          const d = Math.hypot(r.left + r.width / 2 - pointer.x, r.top + r.height / 2 - pointer.y);
          const k = pointer.in ? Math.max(0, 1 - d / RANGE) : 0;
          const e = k * k * (3 - 2 * k);
          to[i].s(1 + 0.16 * e);
          to[i].y(-7 * e);
        });
      };
      const move = (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      };
      const enter = (e) => {
        move(e);
        pointer.in = true;
        gsap.ticker.add(tick);
        gsap.to(loops, { timeScale: 0.3, duration: 0.6, overwrite: true });
      };
      const leave = () => {
        pointer.in = false;
        tick();
        gsap.ticker.remove(tick);
        gsap.to(loops, { timeScale: 1, duration: 0.8, overwrite: true });
      };
      wrap.classList.add("is-dock");
      wrap.addEventListener("pointerenter", enter);
      wrap.addEventListener("pointermove", move, { passive: true });
      wrap.addEventListener("pointerleave", leave);
      return () => {
        gsap.ticker.remove(tick);
        wrap.classList.remove("is-dock");
        wrap.removeEventListener("pointerenter", enter);
        wrap.removeEventListener("pointermove", move);
        wrap.removeEventListener("pointerleave", leave);
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="home" ref={home}>
      {/* ═══════════ HERO ═══════════ */}
      <div className="hero-stage">
      <HeroDots />
      <section className="hero container" aria-label="Introduction">
        <div className="hero-copy">
          <p className="line" style={{ "--d": 0 }}>
            <a href="#hire" className="open-link">
              Open for hire and collabs <i className="fa-solid fa-arrow-down" aria-hidden="true" />
            </a>
          </p>

          {/* letters near the cursor grow heavier (React Bits VariableProximity on Geist's weight axis) */}
          <h1 className="hero-title" ref={title} aria-label={SITE.name}>
            {SITE.name.split(" ").map((word, i) => (
              <React.Fragment key={word}>
                {i > 0 && " "}
                <span className="hero-word-mask" aria-hidden="true">
                  <span className="hero-word" style={{ "--w": i }}>
                    <VariableProximity
                      label={word}
                      fromFontVariationSettings="'wght' 600"
                      toFontVariationSettings="'wght' 860"
                      containerRef={title}
                      radius={120}
                      falloff="gaussian"
                      smoothing={0.25}
                    />
                  </span>
                </span>
              </React.Fragment>
            ))}
          </h1>

          <p className="hero-sub line" style={{ "--d": 3 }}>
            Full-stack software engineer.{" "}
            <span className="hero-build">
              I build{" "}
              <span className="hero-rotator">
                {building}<span className="cursor" aria-hidden="true" />
              </span>
            </span>
          </p>

          <p className="hero-desc line" style={{ "--d": 4 }}>
            I design, build and launch web apps with Next.js, TypeScript and Firebase.
          </p>

          <div className="hero-actions line" style={{ "--d": 5 }}>
            <Link href="/contact?for=hire" className="btn btn-primary btn-lg" data-magnetic>
              Hire me <i className="fa-solid fa-arrow-right" />
            </Link>
            <a href="#projects" className="btn btn-lg" data-magnetic>
              Try my work
            </a>
            <a href={SITE.resume} onClick={openResume} className="btn btn-ghost btn-lg hide-phone">
              <i className="fa-solid fa-file-lines" /> Resume
            </a>
          </div>

        </div>

        <div className="hero-visual line" style={{ "--d": 2 }}>
          <HeroStack projects={HERO_STACK.map((slug) => showcase.find((p) => p.slug === slug)).filter(Boolean)} />
        </div>
      </section>
      </div>

      {/* ═══════════ INTRO: who I am, before anything else ═══════════ */}
      <section className="section container intro" id="intro" aria-label="A short introduction">
        <div>
          <p className="cmd-line mono"><span className="tk-prompt">❯</span> whoami</p>
          <ScrollStatement text="Hi, I'm Jesse. I turn ideas into web apps people can use." />
          <Reveal className="intro-more">
            <p>
              I'm a full-stack engineer in Rivers State, Nigeria, working remotely. I can take care of the
              whole app, or join your team and help with one part of it.
            </p>
            <Link href="/about" className="btn btn-lg">
              More about me <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
        <Reveal className="home-photo">
          <Tilt as="figure" className="home-photo-frame" max={6}>
            <Image src="/jesse-devfest.webp" alt="Arigbo Jesse at DevFest Port Harcourt 2025" width={1000} height={1250} sizes="(min-width: 1000px) 380px, (min-width: 520px) 380px, 100vw" />
          </Tilt>
        </Reveal>
      </section>

      {/* ═══════════ WHAT I CAN DO ═══════════ */}
      <section className="section container" id="help">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>ls ./how-i-can-help</p>
            <SplitHeading text="How I can help" />
          </div>
        </Reveal>

        <ul className="help">
          {HELP.map((h, i) => (
            <Reveal as="li" key={h.title} delay={i * 80} className="help-item">
              <h3>{h.title}</h3>
              <p>{h.text}</p>
              <Link href={h.href} className="text-link">
                {h.link} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* ═══════════ A FEW LIVE PROJECTS ═══════════ */}
      <section className="section" id="projects">
        <ProjectShowcase picks={picks} rest={allProjects.filter((p) => !picks.some((k) => k.project === p))} />
      </section>

      {/* ═══════════ STACK ═══════════ */}
      <section className="section container" id="stack">
        <Reveal className="cmd-head">
          <div>
            <p className="cmd-line"><span className="tk-prompt">❯</span>cat package.json</p>
            <SplitHeading text="My stack" />
            <p className="cmd-sub">The tools I work with.</p>
          </div>
          <Link href="/about#skills" className="text-link">
            What I can do <i className="fa-solid fa-arrow-right" />
          </Link>
        </Reveal>

        <div className="marquee-wrap" aria-label={`${totalTech} technologies`}>
          {[
            [...techStackData.frontend, ...techStackData.extra],
            techStackData.backend,
          ].map((row, ri) => (
            <div key={ri} className={`marquee ${ri % 2 ? "marquee-reverse" : ""}`}>
              {/* rendered twice so the loop is seamless; the copy is hidden from screen readers */}
              {[0, 1].map((copy) => (
                <ul key={copy} className="marquee-track" aria-hidden={copy === 1 || undefined}>
                  {row.map((t) => (
                    <li key={t.name} className="tech-chip">
                      {t.logo ? (
                        <img src={t.logo} alt="" width={20} height={20} loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />
                      ) : (
                        <i className="fa-solid fa-cube" aria-hidden="true" />
                      )}
                      <span>{t.name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
