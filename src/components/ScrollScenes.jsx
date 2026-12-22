"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap, ScrollTrigger, MQ } from "@/lib/gsap";

/**
 * Site-wide declarative scroll motion. Mark elements and they move with the scroll:
 *   data-parallax="0.2"   → drifts against the scroll; bigger = faster, negative = opposite
 *   data-parallax-img     → an image that pans and slightly zooms inside its (clipped) frame
 *   .cmd-line / data-scramble-line → a terminal line whose plain text decodes in (GSAP ScrambleText)
 *   data-decode           → a short, static value that decodes in when it scrolls into view
 *   data-ticks            → a checklist whose boxes tick themselves off one by one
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
      // quoted strings (<span class="tk-str">"…"</span>) decode too
      if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains("tk-str") && node.childNodes.length === 1) {
        node.classList.add("scramble");
        node.dataset.text = node.textContent;
        return;
      }
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
      // keep surrounding spaces outside the span: ScrambleText trims its text
      const [, lead, text, trail] = node.textContent.match(/^(\s*)([\s\S]*?)(\s*)$/);
      const span = document.createElement("span");
      span.className = "scramble";
      span.dataset.text = text;
      span.textContent = text;
      node.replaceWith(...[lead && document.createTextNode(lead), span, trail && document.createTextNode(trail)].filter(Boolean));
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
        gsap.utils.toArray(".cmd-line, [data-scramble-line]").forEach((line) => {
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

        // Short static values (facts, dependencies, contact details) decode as they appear
        ScrollTrigger.batch(gsap.utils.toArray("[data-decode]"), {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            batch.forEach((el, i) => {
              const text = el.dataset.decodeText ?? (el.dataset.decodeText = el.textContent);
              gsap.fromTo(
                el,
                { scrambleText: { text: " ", chars: "" } },
                {
                  duration: Math.min(1.1, 0.3 + text.length * 0.025),
                  delay: 0.25 + i * 0.07,
                  ease: "none",
                  scrambleText: { text, chars: SCRAMBLE_CHARS, revealDelay: 0.1, speed: 0.8 },
                }
              );
            }),
        });

        // Checklists tick their boxes one after another as they scroll into view
        const lists = gsap.utils.toArray("[data-ticks]");
        lists.forEach((list) => {
          list.classList.add("ticks-on");
          ScrollTrigger.batch(list.querySelectorAll("li"), {
            start: "top 88%",
            once: true,
            onEnter: (batch) => batch.forEach((li, i) => gsap.delayedCall(0.3 + i * 0.16, () => li.classList.add("is-ticked"))),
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

        return () => lists.forEach((list) => list.classList.remove("ticks-on"));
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
