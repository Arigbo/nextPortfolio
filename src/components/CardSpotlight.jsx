"use client";

import SpotlightCard from "@/components/reactbits/SpotlightCard";
import { useSite } from "@/components/context";

/**
 * A soft light that follows the cursor across a card and catches its edge
 * (React Bits SpotlightCard), kept quiet and colourless to suit the site.
 * Sits inside the card: the card keeps its own surface, border and tilt.
 */
export default function CardSpotlight({ children, className = "" }) {
  const { theme } = useSite();
  return (
    <SpotlightCard
      theme={theme === "light" ? "light" : "dark"}
      className={`card-spot ${className}`}
      intensity={theme === "light" ? 0.22 : 0.09}
      spotlightSize={300}
      softness={0.8}
      borderGlow={0.55}
      proximity={60}
      smoothing={0.25}
      flare={false}
      style={{ "--spotlight-card-surface": "transparent", "--spotlight-card-border": "transparent", "--spotlight-card-shadow": "none" }}
    >
      {children}
    </SpotlightCard>
  );
}
