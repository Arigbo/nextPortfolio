"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Width the live site is laid out at before being scaled down to fit the frame
const VIEW_W = 1366;
// Sites fade their first screen in after loading: keep the screenshot up until that is done
const SETTLE_MS = 1800;

// Wait until the page itself has finished loading before pulling in another site
const whenPageReady = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

/**
 * The project's real, running website, scaled down into its frame.
 * The screenshot sits underneath and stays visible until the site has loaded,
 * and is all that shows when `live` is off, the site refuses to be framed
 * (project.livePreview false), or the visitor has data saver on.
 * The frame is look-only: clicks and scrolling go to the page around it.
 */
export default function LivePreview({ project, live = true, sizes, priority = false, alt = "" }) {
  const box = useRef(null);
  const settle = useRef(0);
  const [size, setSize] = useState(null);
  const [ready, setReady] = useState(false); // in view, and the page is done loading
  const [loaded, setLoaded] = useState(false);

  const canFrame = Boolean(live && project.livePreview && project.link);

  useEffect(() => {
    if (!canFrame) return;
    if (navigator.connection?.saveData) return;
    const el = box.current;
    let cancelled = false;

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0) setSize({ width, height });
    });
    ro.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        whenPageReady().then(() => !cancelled && setReady(true));
      },
      { rootMargin: "200px" }
    );
    io.observe(el);

    return () => {
      cancelled = true;
      ro.disconnect();
      io.disconnect();
    };
  }, [canFrame]);

  // A card that stops being live drops its frame; it loads fresh next time
  useEffect(() => {
    if (!canFrame) setLoaded(false);
    return () => clearTimeout(settle.current);
  }, [canFrame]);

  const scale = size ? size.width / VIEW_W : 0;
  const showFrame = canFrame && ready && scale > 0;

  return (
    <span className={`live-view ${showFrame && loaded ? "is-loaded" : ""}`} ref={box}>
      {project.imageUrl && (
        <Image
          className="live-shot"
          src={project.imageUrl}
          alt={alt}
          width={project.imageSize.width}
          height={project.imageSize.height}
          sizes={sizes}
          priority={priority}
        />
      )}
      {showFrame && (
        <iframe
          className="live-frame"
          src={project.link}
          title={`${project.title} — live site`}
          style={{ width: VIEW_W, height: size.height / scale, transform: `scale(${scale})` }}
          tabIndex={-1}
          aria-hidden="true"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="strict-origin-when-cross-origin"
          onLoad={() => { settle.current = setTimeout(() => setLoaded(true), SETTLE_MS); }}
        />
      )}
      {showFrame && loaded && (
        <span className="live-badge" aria-hidden="true">
          <i /> live
        </span>
      )}
    </span>
  );
}
