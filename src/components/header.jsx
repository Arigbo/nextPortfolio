"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSite } from "@/components/context";
import Logo from "@/components/Logo";
import { NAV, SITE, isActive } from "@/lib/site";
import { gsap } from "@/lib/gsap";

export default function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme, openPalette } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [past, setPast] = useState(false); // beyond the first screen, where pages have their own "Hire me"
  const [isMac, setIsMac] = useState(false);
  const progress = useRef(null);
  const tabs = useRef(null);
  const marker = useRef(null);

  // One underline that glides to the current tab (GSAP), and previews the tab under the pointer
  const moveMarker = (el, instant = false) => {
    const m = marker.current;
    if (!m) return;
    if (!el) return gsap.to(m, { opacity: 0, duration: 0.2 });
    const props = { x: el.offsetLeft, width: el.offsetWidth, opacity: 1 };
    if (instant || matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.set(m, props);
    else gsap.to(m, { ...props, duration: 0.55, ease: "power3.out", overwrite: true });
  };
  const toCurrent = (instant) => moveMarker(tabs.current?.querySelector(".tab.active"), instant);

  useEffect(() => {
    const first = !marker.current?.dataset.ready;
    if (marker.current) marker.current.dataset.ready = "1";
    toCurrent(first);
    const onResize = () => toCurrent(true);
    window.addEventListener("resize", onResize);
    document.fonts?.ready.then(() => toCurrent(true));
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      setPast(window.scrollY > 480);
      // reading-progress line under the header
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu on navigation, and lock scroll while it's open
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const themeLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""} ${menuOpen ? "menu-open" : ""} ${past && pathname !== "/contact" ? "has-hire" : ""}`}>
      <span className="scroll-progress" ref={progress} aria-hidden="true" />
      <div className="header-inner container">
        <Link href="/" className="brand" aria-label={`${SITE.name} — home`}>
          <Logo />
          <span className="brand-path">
            <span className="tk-prompt">~/</span>{SITE.handle}
            <span className="brand-branch"> git:(<span>main</span>)</span>
          </span>
        </Link>

        <nav className="tabs has-marker" aria-label="Main" ref={tabs} onMouseLeave={() => toCurrent()}>
          <span className="tabs-marker" ref={marker} aria-hidden="true" />
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`tab ${isActive(pathname, item.href) ? "active" : ""}`}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              onMouseEnter={(e) => moveMarker(e.currentTarget)}
              onFocus={(e) => moveMarker(e.currentTarget)}
              onBlur={() => toCurrent()}
            >
              <i className={`${item.icon} tone-${item.tone}`} aria-hidden="true" />
              {item.file}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          {pathname !== "/contact" && (
            <Link href="/contact?for=hire" className="btn btn-primary btn-sm header-hire">Hire me</Link>
          )}

          <button className="search-trigger" onClick={openPalette} aria-label="Open command palette">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <span className="search-trigger-text">Search…</span>
            <kbd>{isMac ? "⌘" : "Ctrl"} K</kbd>
          </button>

          <button className="icon-btn" onClick={toggleTheme} aria-label={themeLabel} title={themeLabel}>
            <i className={theme === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"} aria-hidden="true" />
          </button>

          <button
            className="icon-btn menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <i className={menuOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars"} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Mobile menu — a little shell session */}
      <div id="mobile-menu" className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen} data-lenis-prevent>
        <div className="mobile-menu-inner container">
          <p className="mobile-menu-cmd"><span className="tk-prompt">❯</span> ls ~/</p>
          {NAV.map((item, i) => (
            <Link
              key={item.href}
              href={item.href}
              className={`mobile-link ${isActive(pathname, item.href) ? "active" : ""}`}
              style={{ "--i": i }}
              tabIndex={menuOpen ? 0 : -1}
            >
              <i className={`${item.icon} tone-${item.tone}`} aria-hidden="true" />
              <span>{item.label}</span>
              <span className="mobile-link-file">{item.file}</span>
            </Link>
          ))}
          <div className="mobile-menu-foot">
            <button className="btn btn-ghost" onClick={() => { setMenuOpen(false); openPalette(); }} tabIndex={menuOpen ? 0 : -1}>
              <i className="fa-solid fa-magnifying-glass" /> Search
            </button>
            <Link href="/contact" className="btn btn-primary" tabIndex={menuOpen ? 0 : -1}>
              Message me <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
