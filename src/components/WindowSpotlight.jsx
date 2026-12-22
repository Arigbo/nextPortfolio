"use client";

import { useEffect } from "react";

const TARGETS = ".window, .social, .pager-link";

/**
 * Site-wide version of the cursor spotlight (after React Bits SpotlightCard):
 * one listener tells whichever window/panel the pointer is over where the
 * pointer is, and CSS (`--mx`/`--my` in globals.scss) paints a soft light there.
 */
export default function WindowSpotlight() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    let last = null;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      if (!last) return;
      const r = last.getBoundingClientRect();
      last.style.setProperty("--mx", `${x - r.left}px`);
      last.style.setProperty("--my", `${y - r.top}px`);
    };
    const onMove = (e) => {
      last = e.target.closest?.(TARGETS) ?? null;
      x = e.clientX;
      y = e.clientY;
      if (last && !frame) frame = requestAnimationFrame(paint);
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
