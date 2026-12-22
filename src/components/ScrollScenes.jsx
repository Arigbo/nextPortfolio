"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, MQ } from "@/lib/gsap";

/**
 * Site-wide declarative scroll motion. Mark elements and they move with the scroll:
 *   data-parallax="0.2"   → drifts against the scroll; bigger = faster, negative = opposite
 *   data-parallax-img     → an image that pans and slightly zooms inside its (clipped) frame
 * Re-scans after every navigation. Off with reduced motion.
 * Don't put these on .reveal / .tilt elements — those already own `transform`.
 */
const SCRAMBLE_CHARS = "01<>/{}[]_-=+*#$%";

/**
 * The plain-text parts of a terminal line (not its ❯ prompt or other styled
 * pieces), each wrapped once in a span that remembers its text, for ScrambleText.
 */
function scrambleTargets(line) {
  if (!line.dataset.scramble) {
    line.dataset.scramble = "1";
    [...line.childNodes].forEach((node) => {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
      const span = document.createElement("span");
      span.className = "scramble";
      span.dataset.text = node.textContent;
      span.textContent = node.textContent;
      node.replaceWith(span);
    });
  }
  return [...line.querySelectorAll(":scope > .scramble")];
}

export default function ScrollScenes() {
  const pathname = usePathname();

  useEffect(() => {
    const mm = gsap.matchMedia();
    // let the new page render (and fonts settle) before measuring
    const t = setTimeout(() => {
      mm.add(MQ.motion, () => {
        gsap.utils.toArray("[data-parallax]").forEach((el) => {
          const speed = parseFloat(el.dataset.parallax) || 0.15;
          gsap.fromTo(
            el,
            { yPercent: speed * 40 },
            {
              yPercent: -speed * 40,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });

        // Terminal command lines decode themselves as they come into view
        gsap.utils.toArray(".cmd-line").forEach((line) => {
          scrambleTargets(line).forEach((span, i) => {
            const text = span.dataset.text;
            ScrollTrigger.create({
              trigger: line,
              start: "top 92%",
              once: true,
              onEnter: () =>
                gsap.fromTo(
                  span,
                  { scrambleText: { text: " ", chars: "" } },
                  {
                    duration: Math.min(1.4, 0.35 + text.length * 0.03),
                    delay: 0.15 + i * 0.1,
                    ease: "none",
                    scrambleText: { text, chars: SCRAMBLE_CHARS, revealDelay: 0.15, speed: 0.7 },
                  }
                ),
            });
          });
        });

        gsap.utils.toArray("[data-parallax-img]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: -7, scale: 1.14 },
            {
              yPercent: 7,
              scale: 1.14,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        });
      });
      ScrollTrigger.refresh();
    }, 80);

    return () => {
      clearTimeout(t);
      mm.revert();
    };
  }, [pathname]);

  return null;
}
