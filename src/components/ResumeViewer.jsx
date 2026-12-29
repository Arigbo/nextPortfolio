"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import DownloadButton from "@/components/DownloadButton";
import { RESUME } from "@/lib/resume";
import "@/styles/resume.scss";

const CLOSE_MS = 320; // keep in step with .resume-viewer.is-closing

/**
 * Resume preview, opened from anywhere with openResume() (lib/resume.js).
 * The window grows out of the button that opened it, then the pages unfold
 * into place one after another; it shrinks back into that button on close.
 */
export default function ResumeViewer() {
  const [phase, setPhase] = useState("closed"); // closed | open | closing
  const [origin, setOrigin] = useState(null);
  const closeBtn = useRef(null);
  const opener = useRef(null);

  useEffect(() => {
    const onOpen = (e) => {
      opener.current = document.activeElement;
      setOrigin(e.detail);
      setPhase("open");
    };
    window.addEventListener("resume:open", onOpen);
    return () => window.removeEventListener("resume:open", onOpen);
  }, []);

  const close = useCallback(() => {
    setPhase((p) => (p === "open" ? "closing" : p));
  }, []);

  useEffect(() => {
    if (phase === "closing") {
      const t = setTimeout(() => {
        setPhase("closed");
        opener.current?.focus?.();
      }, CLOSE_MS);
      return () => clearTimeout(t);
    }
    if (phase !== "open") return;

    // freeze the page behind (Lenis and native scroll), focus the window, Esc closes
    const lenis = window.__lenis;
    lenis?.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, close]);

  if (phase === "closed") return null;

  // where the window grows from, relative to the viewport centre
  const from = origin
    ? { "--from-x": `${origin.x - window.innerWidth / 2}px`, "--from-y": `${origin.y - window.innerHeight / 2}px` }
    : {};

  return (
    <div className={`resume-viewer ${phase === "closing" ? "is-closing" : ""}`} style={from}>
      <div className="resume-backdrop" onClick={close} aria-hidden="true" />
      <div className="resume-window" role="dialog" aria-modal="true" aria-labelledby="resume-title">
        <div className="resume-bar">
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <p id="resume-title" className="resume-name mono">
            <i className="fa-solid fa-file-pdf" aria-hidden="true" /> Resume.pdf
            <span className="dim"> · {RESUME.pages.length} {RESUME.pages.length === 1 ? "page" : "pages"}</span>
          </p>
          <div className="resume-actions">
            <a href={RESUME.file} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm resume-newtab">
              <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" /> <span>Open</span>
            </a>
            <DownloadButton className="btn btn-primary btn-sm" label="Download" />
            <button ref={closeBtn} type="button" className="resume-close" onClick={close} aria-label="Close resume preview">
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="resume-pages" data-lenis-prevent>
          {RESUME.pages.map((pg, i) => (
            <figure className="resume-page" key={pg.src} style={{ "--p": i }}>
              <Image
                src={pg.src}
                alt={`Resume, page ${i + 1} of ${RESUME.pages.length}`}
                width={pg.width}
                height={pg.height}
                sizes="(min-width: 1700px) 1000px, (min-width: 860px) 760px, 92vw"
                priority={i === 0}
              />
              <span className="resume-scan" aria-hidden="true" />
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}
