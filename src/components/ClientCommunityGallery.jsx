"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import Tilt from "@/components/Tilt";
import { gsap, ScrollTrigger, MQ } from "@/lib/gsap";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/* ─────────────────────────────────────────────────────────────
   Constants
───────────────────────────────────────────────────────────── */
const MAX_RETRIES  = 3;
const RETRY_DELAYS = [1500, 3000, 6000];
const INITIAL_BATCH = 30;
const MORE_BATCH    = 30;

/* ─────────────────────────────────────────────────────────────
   MasonryImage  — self-contained loading + retry
───────────────────────────────────────────────────────────── */
function MasonryImage({ photo, index, onOpen }) {
  const [status,    setStatus]    = useState("loading"); // loading | loaded | retrying | failed
  const [retries,   setRetries]   = useState(0);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);
  const countRef = useRef(null);

  useEffect(() => () => {
    clearTimeout(timerRef.current);
    clearInterval(countRef.current);
  }, []);

  const scheduleRetry = (attempt) => {
    const delay = RETRY_DELAYS[Math.min(attempt, RETRY_DELAYS.length - 1)];
    let rem = Math.ceil(delay / 1000);
    setCountdown(rem);
    setStatus("retrying");
    countRef.current = setInterval(() => {
      rem -= 1;
      setCountdown(rem);
      if (rem <= 0) clearInterval(countRef.current);
    }, 1000);
    timerRef.current = setTimeout(() => {
      clearInterval(countRef.current);
      setStatus("loading");
    }, delay);
  };

  const handleError = () => {
    const next = retries + 1;
    setRetries(next);
    if (next <= MAX_RETRIES) scheduleRetry(retries);
    else setStatus("failed");
  };

  const manualRetry = (e) => {
    e.stopPropagation();
    clearTimeout(timerRef.current);
    clearInterval(countRef.current);
    setRetries(0);
    setStatus("loading");
  };

  const isPending = status === "loading" || status === "retrying";

  return (
    <Tilt
      max={4}
      data-cursor={status === "loaded" ? "Open" : undefined}
      className={`masonry-item ${status === "loaded" ? "clickable is-loaded" : ""}`}
      onClick={(e) => status === "loaded" && onOpen(photo, index, e.currentTarget)}
      role={status === "loaded" ? "button" : undefined}
      tabIndex={status === "loaded" ? 0 : undefined}
      aria-label={status === "loaded" ? `View photo: ${photo.caption}` : undefined}
      onKeyDown={(e) => e.key === "Enter" && status === "loaded" && onOpen(photo, index, e.currentTarget)}
    >
      {isPending && (
        <div className="masonry-skeleton" aria-hidden="true">
          {status === "retrying" && (
            <span className="retry-text mono">retrying in {countdown}s…</span>
          )}
        </div>
      )}

      {status !== "failed" && (
        <Image
          key={retries} // remounting is how a retry re-requests the image
          src={photo.url}
          alt={photo.caption}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 1800px) 21vw, (min-width: 1360px) 28vw, (min-width: 900px) 380px, (min-width: 560px) 50vw, 100vw"
          className="masonry-img"
          // Kept in the layout (not display:none) while pending — hidden lazy images never start loading
          style={isPending ? { position: "absolute", inset: 0, height: "100%", objectFit: "cover", opacity: 0 } : undefined}
          onLoad={() => setStatus("loaded")}
          onError={handleError}
        />
      )}

      {status === "failed" && (
        <button className="masonry-failed mono" onClick={manualRetry} aria-label="Retry loading image">
          <i className="fa-solid fa-rotate-right" />
          <span>load failed — retry</span>
        </button>
      )}

      {status === "loaded" && (
        <div className="masonry-caption">
          <span className="tag">{photo.tag}</span>
          <p>{photo.caption}</p>
        </div>
      )}
    </Tilt>
  );
}

/* ─────────────────────────────────────────────────────────────
   ClientCommunityGallery
───────────────────────────────────────────────────────────── */
export default function ClientCommunityGallery({ category }) {
  const photos = category.photos;
  const total  = photos.length;

  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);
  const [activePhoto, setActivePhoto] = useState(null);
  const [photoIndex,  setPhotoIndex]  = useState(0);
  const filmStripRef = useRef(null);
  const masonryRef = useRef(null);
  const lightboxImg = useRef(null);
  const flipFrom = useRef(null);

  /* Photos unveil in staggered waves as they scroll into view (GSAP ScrollTrigger.batch) */
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(MQ.motion, () => {
      const fresh = gsap.utils.toArray(".masonry-item:not([data-in])", masonryRef.current);
      if (!fresh.length) return;
      gsap.set(fresh, { opacity: 0, clipPath: "inset(14% 0% 0% 0% round 12px)" });
      ScrollTrigger.batch(fresh, {
        start: "top 94%",
        once: true,
        onEnter: (batch) => {
          batch.forEach((el) => (el.dataset.in = "1"));
          gsap.to(batch, { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 0.8, stagger: 0.08, ease: "power3.out", clearProps: "clipPath,opacity" });
        },
      });
      ScrollTrigger.refresh();
    });
    return () => mm.revert();
  }, [visibleCount, category.id]);

  /* Reset on category change */
  useEffect(() => {
    setVisibleCount(INITIAL_BATCH);
    setActivePhoto(null);
  }, [category.id]);

  /* Keyboard navigation + scroll lock for lightbox */
  useEffect(() => {
    if (activePhoto === null) return;
    const handler = (e) => {
      if (e.key === "Escape")          closeLightbox();
      else if (e.key === "ArrowRight") nav(1);
      else if (e.key === "ArrowLeft")  nav(-1);
    };
    window.addEventListener("keydown", handler);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handler);
      document.body.style.overflow = "";
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePhoto, photoIndex]);

  /* Keep the active film-strip thumb centred */
  useEffect(() => {
    if (!filmStripRef.current || activePhoto === null) return;
    const thumb = filmStripRef.current.querySelector(".film-thumb.active");
    if (thumb) thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [photoIndex, activePhoto]);

  const openLightbox = useCallback((photo, index, from) => {
    // remember where the thumbnail is, so the viewer can grow out of it
    const thumb = from?.querySelector("img");
    flipFrom.current = thumb ? { rect: thumb.getBoundingClientRect(), src: thumb.currentSrc } : null;
    setActivePhoto(photo);
    setPhotoIndex(index);
  }, []);

  /* Opening: the photo flies from its thumbnail to the viewer (a FLIP tween) */
  useIsoLayoutEffect(() => {
    const flip = flipFrom.current;
    const img = lightboxImg.current;
    flipFrom.current = null;
    if (!flip || !img || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = img.closest(".lightbox");
    box?.classList.add("is-flip-open"); // no zoom/fade entrance on the stage while flipping
    img.classList.add("is-flip");
    // the (cached) thumbnail shows through until the full-size photo arrives
    img.style.backgroundImage = `url("${flip.src}")`;
    const from = flip.rect;
    const to = img.getBoundingClientRect();
    if (!to.width || !to.height) return;
    gsap.fromTo(
      img,
      { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height, transformOrigin: "0 0" },
      {
        x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: "power3.inOut", clearProps: "transform,transformOrigin",
        onComplete: () => { img.classList.remove("is-flip"); box?.classList.remove("is-flip-open"); },
      }
    );
  }, [activePhoto]);

  const closeLightbox = () => setActivePhoto(null);

  const nav = (dir) => {
    const newIdx = (photoIndex + dir + total) % total;
    setPhotoIndex(newIdx);
    setActivePhoto(photos[newIdx]);
  };

  const loadMore = () => setVisibleCount((prev) => Math.min(prev + MORE_BATCH, total));

  const hasMore = visibleCount < total;
  const visiblePhotos = photos.slice(0, visibleCount);
  const stripStart = Math.max(0, photoIndex - 6);

  return (
    <div className="page container gallery">
      {/* ═══ Header ═══ */}
      <Reveal className="cmd-head">
        <div>
          <nav className="crumbs mono" aria-label="Breadcrumb">
            <span className="tk-prompt">❯</span>
            <span className="dim">cd</span>
            <Link href="/about">~/about</Link>/<Link href="/about#community">community</Link>/<span className="bright">{category.id}</span>
          </nav>
          <SplitHeading as="h1" text={category.title} />
          <p className="cmd-sub">{category.description}</p>
        </div>
        <p className="mono gallery-total">
          <span className="dim">total</span> <span className="bright">{total.toLocaleString()}</span>
        </p>
      </Reveal>

      <div className="gallery-bar mono">
        <span className="tk-com"># showing {Math.min(visibleCount, total).toLocaleString()} of {total.toLocaleString()} photos</span>
        <Link href="/about#community" className="text-link">
          <i className="fa-solid fa-arrow-left" /> cd ..
        </Link>
      </div>

      {/* ═══ Masonry grid ═══ */}
      <div className="masonry" ref={masonryRef}>
        {visiblePhotos.map((photo, index) => (
          <MasonryImage
            key={`${category.id}-${index}`}
            photo={photo}
            index={index}
            onOpen={openLightbox}
          />
        ))}
      </div>

      {hasMore ? (
        <div className="gallery-more">
          <button className="btn" onClick={loadMore}>
            <i className="fa-solid fa-plus" /> Load more <span className="dim">({(total - visibleCount).toLocaleString()} remaining)</span>
          </button>
        </div>
      ) : (
        total > INITIAL_BATCH && (
          <p className="gallery-done mono">
            <span className="accent">✓</span> all {total.toLocaleString()} photos loaded
          </p>
        )
      )}

      {/* ═══ Lightbox ═══ */}
      {activePhoto && (
        <div className="lightbox" onClick={closeLightbox} role="dialog" aria-modal="true" aria-label="Photo viewer" data-lenis-prevent>
          <div className="lightbox-top mono" onClick={(e) => e.stopPropagation()}>
            <span>
              <span className="bright">{category.id}/</span>
              <span className="dim"> {photoIndex + 1} / {total.toLocaleString()}</span>
            </span>
            <button className="icon-btn" onClick={closeLightbox} aria-label="Close viewer">
              <i className="fa-solid fa-xmark" />
            </button>
          </div>

          <button
            className="lightbox-nav prev icon-btn"
            onClick={(e) => { e.stopPropagation(); nav(-1); }}
            aria-label="Previous photo"
          >
            <i className="fa-solid fa-chevron-left" />
          </button>

          <figure className="lightbox-stage" onClick={(e) => e.stopPropagation()}>
            <Image key={photoIndex} ref={lightboxImg} style={{ width: `min(100%, calc((100vh - 230px) * ${activePhoto.width / activePhoto.height}))`, aspectRatio: `${activePhoto.width} / ${activePhoto.height}` }} src={activePhoto.url} alt={activePhoto.caption} width={activePhoto.width} height={activePhoto.height} sizes="100vw" className="lightbox-img" priority />
            <figcaption className="lightbox-caption">
              <span className="tag">{activePhoto.tag}</span>
              <p>{activePhoto.caption}</p>
            </figcaption>
          </figure>

          <button
            className="lightbox-nav next icon-btn"
            onClick={(e) => { e.stopPropagation(); nav(1); }}
            aria-label="Next photo"
          >
            <i className="fa-solid fa-chevron-right" />
          </button>

          <div className="film-strip" ref={filmStripRef} onClick={(e) => e.stopPropagation()}>
            {photos.slice(stripStart, photoIndex + 10).map((photo, i) => {
              const ri = stripStart + i;
              return (
                <Image
                  key={ri}
                  src={photo.url}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  sizes="72px"
                  className={`film-thumb ${ri === photoIndex ? "active" : ""}`}
                  onClick={() => { setPhotoIndex(ri); setActivePhoto(photos[ri]); }}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
