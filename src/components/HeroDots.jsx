"use client";

import { useEffect, useState } from "react";
import DotGrid from "@/components/reactbits/DotGrid";
import { useSite } from "@/components/context";

// DotGrid takes hex colours: the faint dot and the accent each theme uses
const COLORS = {
  dark: { base: "#2b2e34", active: "#8cc3a4" },
  light: { base: "#d3d3ce", active: "#3b7a5b" },
};

/**
 * The hero's living dot field (React Bits DotGrid): dots ripple away from the
 * cursor and a click sends a shockwave through them. It fades out at the edges
 * into the page's static dot grid, so the two read as one surface.
 * Skipped on phones/tablets (no hover, and it saves battery) — the static grid shows there.
 */
export default function HeroDots() {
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

  return (
    <div className="hero-dots" aria-hidden="true">
      <DotGrid
        dotSize={3}
        gap={21}
        baseColor={c.base}
        activeColor={c.active}
        proximity={130}
        strength={0.9}
        returnDuration={0.9}
        shockRadius={300}
        shockStrength={3.5}
        swell={0.7}
        stretch={0.45}
        glow={0.35}
      />
    </div>
  );
}
