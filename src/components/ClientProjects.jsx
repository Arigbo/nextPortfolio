"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import ProjectCard from "@/components/ProjectCard";
import HeroDots from "@/components/HeroDots";
import CountUp from "@/components/CountUp";
import { allProjects } from "@/lib/projectsData";
import { gsap, Flip } from "@/lib/gsap";
import "@/styles/projects.scss";

const FILTERS = [
  { value: "All", flag: "--all" },
  { value: "Full-Stack", flag: "--full-stack" },
  { value: "Frontend", flag: "--frontend" },
];

const matches = (p, filter, search) => {
  const q = search.trim().toLowerCase();
  const matchCat = filter === "All" || p.category === filter;
  const matchSearch =
    !q ||
    p.title.toLowerCase().includes(q) ||
    p.description.toLowerCase().includes(q) ||
    p.techStack.some((t) => t.toLowerCase().includes(q));
  return matchCat && matchSearch;
};

export default function ClientProjects() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState(""); // applied search
  const [query, setQuery] = useState(""); // what's in the box (updates instantly)
  const grid = useRef(null);
  const flipState = useRef(null);
  const pending = useRef(null);

  const filtered = useMemo(() => allProjects.filter((p) => matches(p, filter, search)), [filter, search]);
  const shown = useMemo(() => new Set(filtered.map((p) => p.id)), [filtered]);

  /*
   * GSAP Flip, in two beats: cards that no longer match fade out where they
   * stand; then every card's position is recorded, the filter applies, and the
   * remaining cards glide from their old spots to their new ones while newcomers
   * fade in. Keeping leavers in the layout until they're gone means nothing jumps.
   */
  const apply = (nextFilter, nextSearch) => {
    const items = grid.current ? [...grid.current.querySelectorAll(".project-grid-item")] : [];
    const commit = () => {
      if (items.length) flipState.current = Flip.getState(items);
      setFilter(nextFilter);
      setSearch(nextSearch);
    };
    pending.current?.kill();
    if (!items.length || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFilter(nextFilter);
      setSearch(nextSearch);
      return;
    }
    const leaving = items.filter((el) => !el.hidden && !matches(allProjects.find((p) => p.id === el.dataset.id), nextFilter, nextSearch));
    if (!leaving.length) return commit();
    pending.current = gsap.to(leaving, {
      opacity: 0,
      scale: 0.94,
      duration: 0.22,
      ease: "power2.in",
      // a newer keystroke/click took over: put these back as they were
      onInterrupt: () => gsap.set(leaving, { clearProps: "opacity,transform" }),
      onComplete: () => {
        gsap.set(leaving, { clearProps: "opacity,transform" });
        commit();
      },
    });
  };
  const changeFilter = (value) => apply(value, search);
  const changeSearch = (value) => {
    setQuery(value);
    apply(filter, value);
  };
  const clearAll = () => {
    setQuery("");
    apply("All", "");
  };

  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      targets: grid.current.querySelectorAll(".project-grid-item:not([hidden])"),
      duration: 0.6,
      ease: "power3.inOut",
      toggleClass: "is-flipping",
      onEnter: (els) =>
        gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.45, delay: 0.12, clearProps: "opacity,transform" }),
    });
  }, [filter, search]);

  // Three-column layout on wide screens: columns drift at different speeds while scrolling
  useEffect(() => {
    if (!grid.current) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px) and (prefers-reduced-motion: no-preference)", () => {
      const speeds = [0, 60, -30]; // px of travel per column across the grid's scroll range
      grid.current.querySelectorAll(".drift").forEach((el) => {
        const travel = speeds[Number(el.dataset.col)] ?? 0;
        if (!travel) return;
        gsap.fromTo(el, { y: travel / 2 }, {
          y: -travel / 2,
          ease: "none",
          scrollTrigger: { trigger: grid.current, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    return () => mm.revert();
  }, [filter, search]);

  const countFor = (value) =>
    value === "All" ? allProjects.length : allProjects.filter((p) => p.category === value).length;

  return (
    <div className="page container projects-page has-dots">
      <HeroDots variant="page" />
      <Reveal className="cmd-head">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>ls -la ./projects</p>
          <SplitHeading as="h1" text="Projects" />
          <p className="cmd-sub">
            Web applications, platforms and client sites I've built — from a student-housing
            marketplace to a patient–doctor portal. Open any project for the full case study.
          </p>
        </div>
        <p className="projects-total mono">
          <span className="dim">total</span> <CountUp className="bright" to={allProjects.length} delay={0.5} duration={1.2} />
        </p>
      </Reveal>

      {/* ── Controls ── */}
      <Reveal className="projects-controls" delay={80}>
        <label className="grep">
          <span className="grep-prefix" aria-hidden="true">
            <span className="tk-prompt">❯</span> grep -i
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => changeSearch(e.target.value)}
            placeholder='"title, tech or keyword"'
            aria-label="Search projects"
            spellCheck={false}
          />
          {query && (
            <button className="grep-clear" onClick={() => changeSearch("")} aria-label="Clear search">
              <i className="fa-solid fa-xmark" />
            </button>
          )}
        </label>

        <div className="flags" role="group" aria-label="Filter by category">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              className={`flag ${filter === f.value ? "active" : ""}`}
              onClick={() => changeFilter(f.value)}
              aria-pressed={filter === f.value}
            >
              {f.flag} <span className="flag-count">{countFor(f.value)}</span>
            </button>
          ))}
        </div>
      </Reveal>

      <p className="projects-result mono" aria-live="polite">
        <span className="tk-com"># {filtered.length} {filtered.length === 1 ? "result" : "results"}</span>
        {search && <span className="dim"> for "{search}"</span>}
      </p>

      {/* every card stays in the DOM (filtered-out ones are hidden) so Flip can animate them */}
      <div className="project-grid" ref={grid}>
        {allProjects.map((p, i) => {
          const col = filtered.findIndex((f) => f.id === p.id) % 3;
          return (
            <Reveal key={p.id} delay={(i % 3) * 80} className="project-grid-item" hidden={!shown.has(p.id)} data-id={p.id}>
              <div className="drift" data-col={col < 0 ? 0 : col}>
                <ProjectCard project={p} />
              </div>
            </Reveal>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="window empty-state">
          <div className="window-bar">
            <span className="dots"><i /><i /><i /></span>
            <span className="window-title">zsh</span>
          </div>
          <div className="window-body">
            <p className="code">
              <span className="tk-prompt">❯</span> grep -i "{search}" ./projects{"\n"}
              <span className="err">grep: no matches found</span>
            </p>
            <button className="btn" onClick={clearAll}>
              <i className="fa-solid fa-rotate-left" /> Clear filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
