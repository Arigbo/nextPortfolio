"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { projectPath } from "@/lib/projectsData";
import { useFinePointerMotion, lerp, clamp } from "@/lib/motion";
import LivePreview from "@/components/LivePreview";

const host = (url) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
const SWAP_MS = 900; // keep in step with the stack-arrive / stack-leave keyframes

/**
 * A 3D stack of project windows — the stack itself is the control.
 * Click (or tap) a card behind and it lifts out of the stack and swings to the
 * front while the old front card drops to the back; drag / swipe sideways to flip
 * through; arrow keys do the same when the stack has focus. The front card runs
 * the real site (when the site allows framing) and clicking it opens the case study.
 * The scene leans toward the cursor on fine pointers.
 */
export default function HeroStack({ projects }) {
  const scene = useRef(null);
  const drag = useRef(null);
  const router = useRouter();
  const enabled = useFinePointerMotion();
  const [active, setActive] = useState(0);
  const [swap, setSwap] = useState(null); // { arriving, leaving, dir } while the switch animates
  const n = projects.length;

  const show = (next, dir = 1) => {
    next = (next + n) % n;
    if (next === active) return;
    setSwap({ arriving: next, leaving: active, dir });
    setActive(next);
  };

  useEffect(() => {
    if (!swap) return;
    const t = setTimeout(() => setSwap(null), SWAP_MS);
    return () => clearTimeout(t);
  }, [swap]);

  // The whole scene leans toward the cursor (eased, so it feels weighty)
  useEffect(() => {
    if (!enabled) return;
    const el = scene.current;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    let raf = 0;

    const tick = () => {
      cur.x = lerp(cur.x, target.x, 0.07);
      cur.y = lerp(cur.y, target.y, 0.07);
      el.style.setProperty("--tilt-x", `${cur.y * -7}deg`);
      el.style.setProperty("--tilt-y", `${cur.x * 10}deg`);
      el.style.setProperty("--shift-x", `${cur.x * 10}px`);
      const settled = Math.abs(cur.x - target.x) < 0.001 && Math.abs(cur.y - target.y) < 0.001;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      target.x = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
      target.y = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
      if (!raf) raf = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [enabled]);

  // Drag / swipe sideways across the stack to flip through it
  const onPointerDown = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.moved) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - d.y)) {
      d.moved = true;
      show(active + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }
  };
  const endDrag = () => {
    // let the click that follows a drag see it was a drag, then forget it
    setTimeout(() => (drag.current = null), 0);
  };

  const onCardClick = (i, p) => {
    if (drag.current?.moved) return;
    if (i === active) router.push(projectPath(p));
    else show(i);
  };

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      e.preventDefault();
      show(active + step, step);
    } else if (e.key === "Enter") {
      router.push(projectPath(projects[active]));
    }
  };

  const current = projects[active];

  return (
    <div className="stack3d-wrap">
      <div
        className={`stack3d ${enabled ? "is-live" : ""}`}
        ref={scene}
        role="group"
        aria-roledescription="carousel"
        aria-label={`Recent projects — showing ${current.title}. Arrow keys switch project, Enter opens it.`}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="stack3d-floor" aria-hidden="true" />
        <div className="stack3d-scene">
          {projects.map((p, i) => {
            // the active card sits at the front; the rest queue up behind it in order
            const behind = (i - active + n) % n;
            const isFront = behind === 0;
            const motion =
              swap?.arriving === i ? "is-arriving" : swap?.leaving === i ? "is-leaving" : "";
            return (
              <div
                key={p.id}
                className={`stack3d-card ${isFront ? "is-front" : ""} ${motion}`}
                style={{ "--i": n - 1 - behind, "--n": n, "--dir": swap?.dir ?? 1 }}
                data-cursor={isFront ? "Open" : "Bring forward"}
                aria-hidden={isFront ? undefined : "true"}
                onClick={() => onCardClick(i, p)}
              >
                <span className="stack3d-bar" aria-hidden="true">
                  <i /><i /><i />
                  <span className="stack3d-url">{host(p.link)}</span>
                  {isFront && <span className="stack3d-count mono">{active + 1}/{n}</span>}
                </span>
                <span className="stack3d-shot">
                  <LivePreview
                    project={p}
                    live={isFront}
                    sizes="(min-width: 1500px) 30vw, (min-width: 1000px) 460px, 70vw"
                    priority={i === 0}
                  />
                </span>
                {isFront && (
                  <span className="stack3d-label" key={p.id}>
                    {p.title} <i className="fa-solid fa-arrow-right" aria-hidden="true" />
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="stack3d-caption mono" aria-hidden="true">
        <span className="dim">{enabled ? "click" : "tap"} a card to bring it forward · drag to flip</span>
      </p>
    </div>
  );
}
