"use client";

import { useRef } from "react";
import VariableProximity from "@/components/reactbits/VariableProximity";

/** Any line of text whose letters grow heavier near the cursor (React Bits VariableProximity). */
export default function ProximityText({ as: Tag = "span", text, from = 600, to = 820, radius = 100, className = "", ...rest }) {
  const ref = useRef(null);
  return (
    <Tag ref={ref} className={className} aria-label={rest["aria-hidden"] ? undefined : text} {...rest}>
      <VariableProximity
        aria-hidden="true"
        label={text}
        fromFontVariationSettings={`'wght' ${from}`}
        toFontVariationSettings={`'wght' ${to}`}
        containerRef={ref}
        radius={radius}
        falloff="gaussian"
        smoothing={0.25}
      />
    </Tag>
  );
}
