"use client";

import { Fragment, useRef } from "react";
import VariableProximity from "@/components/reactbits/VariableProximity";

/**
 * A heading whose words slide up out of a mask, one after another, and whose
 * letters grow heavier near the cursor (React Bits VariableProximity on Geist's
 * weight axis). The slide runs when an ancestor `.reveal` gets `.is-in`
 * (components/Reveal.jsx, `.split-*` in globals.scss). Screen readers get the
 * plain text via aria-label.
 */
export default function SplitHeading({ as: Tag = "h2", text, className = "", proximity = true, ...rest }) {
  const ref = useRef(null);
  return (
    <Tag ref={ref} className={`split-heading ${className}`} aria-label={text} {...rest}>
      {text.split(" ").map((word, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="split-mask" aria-hidden="true">
            <span className="split-word" style={{ "--w": i }}>
              {proximity ? (
                <VariableProximity
                  label={word}
                  fromFontVariationSettings="'wght' 600"
                  toFontVariationSettings="'wght' 820"
                  containerRef={ref}
                  radius={Tag === "h1" ? 110 : 90}
                  falloff="gaussian"
                  smoothing={0.25}
                />
              ) : (
                word
              )}
            </span>
          </span>
        </Fragment>
      ))}
    </Tag>
  );
}
