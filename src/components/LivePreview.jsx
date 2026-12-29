"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

// Width the live site is laid out at before being scaled down to fit the frame
const VIEW_W = 1366;
// Sites fade their first screen in after loading: keep the screenshot up until that is done
const SETTLE_MS = 1800;
// A site that takes longer than this to load is dropped, and the screenshot stays
const GIVE_UP_MS = 15000;
// Out of view for this long, a site is unloaded so it stops using the visitor's device
const UNLOAD_MS = 10000;

// Wait until the page itself has finished loading before pulling in another site
const whenPageReady = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));

/** Running another whole site is too much for a weak device or very slow connection, or for someone who asked for less motion */
const tooMuch = () => {
  const { connection, deviceMemory, hardwareConcurrency } = navigator;
  return (
    connection?.saveData ||
    /2g/.test(connection?.effectiveType ?? "") ||
    deviceMemory <= 2 ||
    hardwareConcurrency <= 2 ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

// Which sites are up and allow this one to frame them (app/api/live). Asked once per visit
let status;
const canShow = async (slug) => {
  status ??= fetch("/api/live").then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  const site = (await status)[slug];
  return Boolean(site?.up && (!site.allow || site.allow.includes("*") || site.allow.includes(location.origin)));
};

/**
 * The project's real, running website, scaled down into its frame. It starts on its
 * own when it comes into view.
 * The screenshot sits underneath and shows until the site has loaded. It is all that
 * shows when `live` is off, the site is down, slow or refuses to be framed, or the
 * visitor's device or connection isn't up to it.
 * The frame is look-only: clicks and scrolling go to the page around it.
 */
export default function LivePreview({ project, live = true, sizes, priority = false, alt = "" }) {
  const box = useRef(null);
  const settle = useRef(0);
  const [size, setSize] = useState(null);
  const [ready, setReady] = useState(false); // in view, checked, and the page is done loading
  const [loaded, setLoaded] = useState(false);

  const canFrame = Boolean(live && project.livePreview && project.link);

  useEffect(() => {
    if (!canFrame || tooMuch()) return;
    const el = box.current;
    let cancelled = false;
    let inView = false;
    let unload = 0;

    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width > 0) setSize({ width, height });
    });
    ro.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        clearTimeout(unload);
        if (!inView) {
          unload = setTimeout(() => {
            setReady(false);
            setLoaded(false);
          }, UNLOAD_MS);
          return;
        }
        whenPageReady()
          .then(() => canShow(project.slug))
          .then((ok) => ok && inView && !cancelled && setReady(true));
      },
      { rootMargin: "200px" }
    );
    io.observe(el);

    return () => {
      cancelled = true;
      clearTimeout(unload);
      ro.disconnect();
      io.disconnect();
      // A card that stops being live drops its frame; it loads fresh next time
      setReady(false);
      setLoaded(false);
    };
  }, [canFrame, project.slug]);

  const scale = size ? size.width / VIEW_W : 0;
  const showFrame = canFrame && ready && scale > 0;

  // Give up on a site that never finishes loading
  useEffect(() => {
    if (!showFrame) return;
    settle.current = setTimeout(() => setReady(false), GIVE_UP_MS);
    return () => clearTimeout(settle.current);
  }, [showFrame]);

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
          onLoad={() => {
            clearTimeout(settle.current);
            settle.current = setTimeout(() => setLoaded(true), SETTLE_MS);
          }}
        />
      )}
    </span>
  );
}
