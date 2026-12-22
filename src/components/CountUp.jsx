"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * A number that counts up to its value the first time it scrolls into view
 * (GSAP + ScrollTrigger). The real value is rendered on the server, so it is
 * correct without JavaScript and for reduced-motion visitors.
 */
export default function CountUp({ to, from = 0, duration = 1.6, delay = 0, className }) {
  const el = useRef(null);

  useEffect(() => {
    const node = el.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const value = { n: from };
    node.textContent = String(from);
    const tween = gsap.to(value, {
      n: to,
      duration,
      delay,
      ease: "power3.out",
      paused: true,
      onUpdate: () => (node.textContent = String(Math.round(value.n))),
    });
    const st = ScrollTrigger.create({ trigger: node, start: "top 92%", once: true, onEnter: () => tween.play() });
    return () => {
      st.kill();
      tween.kill();
      node.textContent = String(to);
    };
  }, [to, from, duration, delay]);

  return (
    <span ref={el} className={className}>
      {to}
    </span>
  );
}
