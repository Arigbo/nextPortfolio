"use client";

import { useEffect, useRef, useState } from "react";
import { RESUME } from "@/lib/resume";

const MIN_MS = 1100; // long enough to see the file drop in, even when it's cached

/**
 * Downloads the resume with a small show: the arrow drops into the tray while a
 * progress fill sweeps the button, then it settles on a check and "Saved".
 * Falls back to a plain download link without JavaScript.
 */
export default function DownloadButton({ className = "btn", label = "Download resume", onDone }) {
  const [state, setState] = useState("idle"); // idle | saving | done
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));

  const save = async (e) => {
    e.preventDefault();
    if (state !== "idle") return;
    setState("saving");
    const started = performance.now();

    let href = RESUME.file;
    let revoke = null;
    try {
      const res = await fetch(RESUME.file);
      if (!res.ok) throw new Error(String(res.status));
      href = URL.createObjectURL(await res.blob());
      revoke = href;
    } catch {
      // network hiccup: let the browser fetch the file itself
    }

    const wait = Math.max(0, MIN_MS - (performance.now() - started));
    later(() => {
      const a = document.createElement("a");
      a.href = href;
      a.download = RESUME.fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) later(() => URL.revokeObjectURL(revoke), 4000);
      setState("done");
      onDone?.();
      later(() => setState("idle"), 2200);
    }, wait);
  };

  return (
    <a
      href={RESUME.file}
      download={RESUME.fileName}
      onClick={save}
      className={`${className} dl-btn is-${state}`}
      aria-live="polite"
      aria-busy={state === "saving"}
      data-magnetic
    >
      <span className="dl-fill" aria-hidden="true" />
      <span className="dl-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <g className="dl-arrow">
            <path d="M12 3v11" />
            <path d="m7 10 5 5 5-5" />
          </g>
          <path className="dl-check" d="m5 12.5 4.5 4.5L19 7.5" />
          <path className="dl-tray" d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
        </svg>
      </span>
      <span className="dl-label">
        {state === "idle" && label}
        {state === "saving" && "Downloading…"}
        {state === "done" && "Saved"}
      </span>
    </a>
  );
}
