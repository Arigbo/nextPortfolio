"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";

/** The email address as a link, with a button that copies it. */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
    } catch {
      return; // copying is blocked here; the link beside it still works
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <span className="copy-email">
      <a href={`mailto:${SITE.email}`} className="fact-link">{SITE.email}</a>
      <button type="button" onClick={copy} className="copy-btn" aria-label="Copy email address">
        <i className={copied ? "fa-solid fa-check" : "fa-regular fa-copy"} aria-hidden="true" />
        <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      </button>
    </span>
  );
}
