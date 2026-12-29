"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import LivePreview from "@/components/LivePreview";
import SplitHeading from "@/components/SplitHeading";
import Reveal from "@/components/Reveal";
import { projectPath } from "@/lib/projectsData";

const host = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const DRAG_START = 6; // px of travel before a press counts as a drag, not a click

// The elastic feel: a slightly loose spring, so the row overshoots a little and settles
const STIFFNESS = 170;
const DAMPING = 19;
const MAX_SPEED = 4500; // px/s
const MAX_LAG = 36; // px the trailing cards fall behind while the row moves

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Pulling past an end gets harder the further you go, like a rubber band */
const rubber = (d) => Math.sign(d) * 260 * (1 - 1 / ((Math.abs(d) * 0.55) / 260 + 1));

/**
 * A sideways row of a few projects, showing the running website where it allows that, with a
 * "see more" card at the end. Moves by swipe, trackpad, mouse drag, arrows or keyboard;
 * normal page scrolling is never captured, so it's easy to go straight past.
 * The movement is elastic: cards spread as it moves, and it bounces at both ends.
 * `picks` is [{ project, line }]; `rest` is the projects that are not in the row.
 */
export default function ProjectShowcase({ picks, rest }) {
  const row = useRef(null);
  const go = useRef(() => {});
  const [inView, setInView] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = [...el.children];
    let frame = 0;
    let last = 0; // time of the previous frame
    let max = 0; // furthest scroll position
    let snaps = []; // resting position of each card
    let lastX = el.scrollLeft;
    let speed = 0; // smoothed scroll speed, px/s
    // `pos` is where the row wants to be. It can go past either end; that part shows as a stretch
    let pos = 0;
    let vel = 0;
    let target = null; // the spring runs while this is set
    let press = null; // mouse drag
    let touch = null;
    let dragged = false;
    let wheeling = null;

    const measure = () => {
      const edge = parseFloat(getComputedStyle(el).paddingRight);
      const end = cards.at(-1);
      max = Math.max(0, end.offsetLeft + end.offsetWidth + edge - el.clientWidth);
      snaps = [...new Set(cards.map((c) => Math.round(clamp(c.offsetLeft - edge, 0, max))))];
    };

    const paint = () => {
      const x = el.scrollLeft;
      el.parentElement.style.setProperty("--progress", max > 0 ? clamp(x / max, 0, 1) : 1);
      const start = x <= 4;
      const end = x >= max - 4;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
      if (still) return;

      const held = target !== null || press || touch?.over || touch?.mode === "hold";
      const pull = held ? rubber(clamp(pos, 0, max) - pos) : 0;
      const lag = clamp(speed * 0.018, -MAX_LAG, MAX_LAG);
      const mid = x + el.clientWidth / 2;
      cards.forEach((c, i) => {
        const p = (c.offsetLeft + c.offsetWidth / 2 - mid) / (el.clientWidth / 2);
        // Cards turn slightly in 3D as they leave the middle of the row
        const out = Math.sign(p) * clamp(Math.abs(p) - 0.55, 0, 1);
        c.style.setProperty("--turn", out.toFixed(3));
        // Past an end, each card further along moves a bit more, so the gaps open up
        const far = Math.min(3, pull > 0 ? i : cards.length - 1 - i);
        // On the move, the cards behind trail a little
        const trail = lag * clamp(p * Math.sign(lag), 0, 1.2);
        c.style.setProperty("--shift", `${(pull * (1 + far * 0.18) + trail).toFixed(2)}px`);
      });
    };

    const tick = (now) => {
      const dt = clamp((now - last) / 1000, 0.001, 1 / 30);
      last = now;
      if (target !== null) {
        vel += (STIFFNESS * (target - pos) - DAMPING * vel) * dt;
        pos += vel * dt;
        if (Math.abs(target - pos) < 0.4 && Math.abs(vel) < 12) {
          pos = target;
          target = null;
          vel = 0;
        }
        el.scrollLeft = clamp(pos, 0, max);
        if (target === null) el.classList.remove("is-moving");
      }

      const x = el.scrollLeft;
      speed += ((x - lastX) / dt - speed) * Math.min(1, dt * 14);
      // A fast swipe that runs into an end bounces off it
      const hit = (x <= 0.5 && lastX > 0.5 && speed < -500) || (x >= max - 0.5 && lastX < max - 0.5 && speed > 500);
      if (hit && !still && target === null && !press && !touch && !wheeling) spring(clamp(x, 0, max), speed * 0.45, x);
      lastX = x;
      paint();

      const busy = target !== null || Math.abs(speed) > 2;
      if (!busy) speed = 0;
      frame = busy && !still ? requestAnimationFrame(tick) : 0;
      if (!frame) paint();
    };
    const wake = () => {
      if (frame) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(tick);
    };

    const spring = (to, v = 0, from = pos) => {
      if (still) {
        el.classList.remove("is-moving");
        el.scrollLeft = to;
        return;
      }
      pos = from;
      vel = clamp(v, -MAX_SPEED, MAX_SPEED);
      target = to;
      el.classList.add("is-moving");
      wake();
    };
    const stop = () => {
      clearTimeout(wheeling?.timer);
      if (target === null) return;
      target = null;
      vel = 0;
      el.classList.remove("is-moving");
      wake();
    };
    const nearest = (x) => snaps.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));

    // Arrows: spring to the next card
    go.current = (dir) => {
      const at = target ?? el.scrollLeft;
      const to = dir > 0 ? snaps.find((s) => s > at + 4) : snaps.findLast((s) => s < at - 4);
      if (to !== undefined) spring(to, vel, target === null ? el.scrollLeft : pos);
    };

    // Mouse: drag, then let go to throw it
    const down = (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      stop();
      if (wheeling) {
        wheeling = null;
        el.classList.remove("is-moving");
      }
      if (e.pointerType !== "mouse") return;
      press = { x: e.clientX, left: el.scrollLeft, lastX: e.clientX, t: e.timeStamp, v: 0 };
      pos = el.scrollLeft;
      dragged = false;
    };
    const move = (e) => {
      if (!press) return;
      const dx = e.clientX - press.x;
      if (!dragged && Math.abs(dx) < DRAG_START) return;
      dragged = true;
      el.classList.add("is-dragging", "is-moving");
      const dt = Math.max(1, e.timeStamp - press.t);
      press.v += (((press.lastX - e.clientX) / dt) * 1000 - press.v) * 0.4;
      press.lastX = e.clientX;
      press.t = e.timeStamp;
      pos = press.left - dx;
      el.scrollLeft = clamp(pos, 0, max);
      wake();
    };
    const up = (e) => {
      if (!press) return;
      const v = e.timeStamp - press.t > 80 ? 0 : press.v; // held still before letting go
      press = null;
      el.classList.remove("is-dragging");
      if (dragged) spring(nearest(clamp(pos + v * 0.18, 0, max)), v);
    };
    const click = (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const noGhost = (e) => e.preventDefault();

    // Touch scrolls natively, except when it starts by pulling past an end: then the row
    // follows the finger itself, which also stops the browser reading it as "go back"
    const touchStart = (e) => {
      const t = e.touches[0];
      touch = { x: t.clientX, y: t.clientY, lastX: t.clientX, t: e.timeStamp, v: 0, mode: null, over: 0 };
    };
    const touchMove = (e) => {
      if (!touch || still) return;
      const t = e.touches[0];
      const dx = t.clientX - touch.x;
      const dy = t.clientY - touch.y;
      const by = t.clientX - touch.lastX;
      const x = el.scrollLeft;
      if (!touch.mode) {
        if (Math.hypot(dx, dy) < 3) return;
        const sideways = Math.abs(dx) > Math.abs(dy);
        const outward = (x <= 0.5 && dx > 0) || (x >= max - 1 && dx < 0);
        touch.mode = !sideways ? "page" : outward && e.cancelable ? "hold" : "native";
        if (touch.mode === "hold") {
          stop();
          touch.left = x;
          el.classList.add("is-moving");
        }
      }
      if (touch.mode === "hold") {
        if (e.cancelable) e.preventDefault();
        const dt = Math.max(1, e.timeStamp - touch.t);
        touch.v += ((-by / dt) * 1000 - touch.v) * 0.4;
        pos = touch.left - dx;
        el.scrollLeft = clamp(pos, 0, max);
        wake();
      } else if (touch.mode === "native" && x >= -1 && x <= max + 2) {
        // a normal swipe that reaches an end with the finger still down
        if (x <= 0.5 && (by > 0 || touch.over > 0)) touch.over = Math.max(0, touch.over + by);
        else if (x >= max - 1 && (by < 0 || touch.over < 0)) touch.over = Math.min(0, touch.over + by);
        else touch.over = 0;
        pos = clamp(x, 0, max) - touch.over;
        wake();
      }
      touch.lastX = t.clientX;
      touch.t = e.timeStamp;
    };
    const touchEnd = (e) => {
      const was = touch;
      touch = null;
      if (was?.mode === "hold") {
        const v = e.timeStamp - was.t > 80 ? 0 : was.v;
        spring(nearest(clamp(pos + v * 0.18, 0, max)), v);
      } else if (was?.over) spring(was.over > 0 ? 0 : max);
    };

    // Trackpad or sideways wheel: the row moves itself, because the browser's snapping
    // pulls back between small movements. It settles on a card once the movement stops
    const wheel = (e) => {
      if (still || press || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      if (e.cancelable) e.preventDefault();
      const by = e.deltaMode === 1 ? e.deltaX * 16 : e.deltaX;
      const springing = target !== null;
      const from = springing || wheeling ? pos : el.scrollLeft;
      clearTimeout(wheeling?.timer);
      if (from + by < 0 || from + by > max) {
        // past an end: stretch, and spring back straight away
        wheeling = null;
        const beyond = clamp(from, 0, max) === from ? 0.5 : 0.2;
        spring(by < 0 ? 0 : max, springing ? vel * 0.6 : 0, clamp(from + by * beyond, -160, max + 160));
        return;
      }
      stop();
      const start = wheeling?.start ?? from;
      pos = from + by;
      el.classList.add("is-moving");
      el.scrollLeft = pos;
      const timer = setTimeout(() => {
        wheeling = null;
        const moved = pos - start;
        // a clear push goes on to the next card instead of falling back
        const lean = Math.abs(moved) > 60 ? Math.sign(moved) * cards[0].offsetWidth * 0.4 : 0;
        spring(nearest(clamp(pos + lean, 0, max)), clamp(speed, -900, 900));
      }, 110);
      wheeling = { start, timer };
    };

    measure();
    paint();
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(el);

    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setInView(true);
      io.disconnect();
    }, { threshold: 0.2 });
    io.observe(el);

    const passive = { passive: true };
    const active = { passive: false };
    const listeners = [
      [el, "scroll", wake, passive],
      [el, "pointerdown", down],
      [window, "pointermove", move],
      [window, "pointerup", up],
      [window, "pointercancel", up],
      [el, "click", click, true],
      [el, "dragstart", noGhost],
      [el, "touchstart", touchStart, passive],
      [el, "touchmove", touchMove, active],
      [el, "touchend", touchEnd],
      [el, "touchcancel", touchEnd],
      [el, "wheel", wheel, active],
    ];
    listeners.forEach(([on, ...args]) => on.addEventListener(...args));

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(wheeling?.timer);
      ro.disconnect();
      io.disconnect();
      listeners.forEach(([on, ...args]) => on.removeEventListener(...args));
    };
  }, []);

  return (
    <div className="showcase">
      <Reveal className="cmd-head container">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>open ./projects --live</p>
          <SplitHeading text="Try my work" />
          <p className="cmd-sub">They're all online. Open one and use it.</p>
        </div>
        <div className="showcase-arrows">
          <button type="button" className="btn" onClick={() => go.current(-1)} disabled={edge.start} aria-label="Previous project">
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
          </button>
          <button type="button" className="btn" onClick={() => go.current(1)} disabled={edge.end} aria-label="Next project">
            <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
        </div>
      </Reveal>

      <ul className={`showcase-row ${inView ? "is-in" : ""}`} ref={row}>
        {picks.map(({ project: p, line }, i) => (
          <li key={p.id} className="showcase-item" style={{ "--i": i }}>
            <div className="showcase-slide">
            <article className="showcase-card">
              <a href={p.link} target="_blank" rel="noopener noreferrer" className="showcase-screen" aria-label={`Open ${p.shortTitle}`} data-cursor="Open">
                <span className="window-bar" aria-hidden="true">
                  <span className="dots"><i /><i /><i /></span>
                  <span className="window-title">{host(p.link)}</span>
                </span>
                <span className="showcase-shot">
                  <LivePreview project={p} sizes="(min-width: 1000px) 600px, 84vw" />
                </span>
              </a>
              <div className="showcase-copy">
                <h3>{p.shortTitle}</h3>
                <p>{line}</p>
                <div className="showcase-links">
                  <a href={p.link} target="_blank" rel="noopener noreferrer" className="text-link">
                    Try it <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                  </a>
                  <Link href={projectPath(p)} className="text-link showcase-how">How I built it</Link>
                </div>
              </div>
            </article>
            </div>
          </li>
        ))}
        <li className="showcase-item showcase-more" style={{ "--i": picks.length }}>
          <div className="showcase-slide">
          <Link href="/projects" className="showcase-card">
            <span className="showcase-more-title">
              See more <i className="fa-solid fa-arrow-right" aria-hidden="true" />
            </span>
            <span className="showcase-more-text">
              {rest.map((p) => p.shortTitle).join(", ")}
            </span>
          </Link>
          </div>
        </li>
      </ul>

      <div className="container" aria-hidden="true"><div className="showcase-progress" /></div>
    </div>
  );
}
