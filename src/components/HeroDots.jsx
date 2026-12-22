"use client";

import { useEffect, useState } from "react";
import DotGrid from "@/components/reactbits/DotGrid";
import { useSite } from "@/components/context";

const COLORS = {
  dark: { base: "#2b2e34", active: "#8cc3a4" },
  light: { base: "#d3d3ce", active: "#3b7a5b" },
};

// "hero": the home intro. "page": a quieter field behind each page's heading.
const VARIANTS = {
  hero: { className: "hero-dots", dotSize: 3, gap: 21, proximity: 130, strength: 0.9, shockRadius: 300, shockStrength: 3.5, swell: 0.7, stretch: 0.45, glow: 0.35 },
  page: { className: "page-dots", dotSize: 2.5, gap: 22, proximity: 110, strength: 0.75, shockRadius: 240, shockStrength: 2.6, swell: 0.55, stretch: 0.4, glow: 0.25 },
};

/**
 * A field of dots that swell and light up around the cursor and ripple on
 * click (React Bits DotGrid). Mouse/trackpad devices only: on touch screens it
 * would just cost battery.
 */
export default function HeroDots({ variant = "hero" }) {
  const { theme } = useSite();
  const [on, setOn] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(hover: hover) and (pointer: fine)");
    const sync = () => setOn(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!on) return null;
  const c = COLORS[theme] ?? COLORS.dark;
  const { className, ...v } = VARIANTS[variant] ?? VARIANTS.hero;

  return (
    <div className={className} aria-hidden="true">
      <DotGrid {...v} baseColor={c.base} activeColor={c.active} returnDuration={0.9} />
    </div>
  );
}
