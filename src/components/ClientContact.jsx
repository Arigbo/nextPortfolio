"use client";

import React, { useEffect, useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import HeroDots from "@/components/HeroDots";
import { gsap } from "@/lib/gsap";
import { SITE, SOCIALS } from "@/lib/site";
import "@/styles/contact.scss";

const EMPTY = { name: "", email: "", subject: "", message: "" };
const MAX_MESSAGE = 1000;

export default function ClientContact() {
  const [form, setForm] = useState(EMPTY);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const plane = useRef(null);
  const sentPanel = useRef(null);

  // Live local time where I am (WAT). Starts empty so server and client markup match.
  const [localTime, setLocalTime] = useState("--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" });
    const tick = () => setLocalTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // No backend: compose the message in the visitor's own email app.
  // First the paper plane takes off (GSAP), then the email app opens.
  const handleSubmit = (e) => {
    e.preventDefault();
    if (sending) return;
    const subject = form.subject || `Hello from ${form.name}`;
    const body = `${form.message}\n\n— ${form.name}\n${form.email}`;
    const go = () => {
      window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setSending(false);
      setSent(true);
    };
    if (!plane.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return go();
    setSending(true);
    gsap
      .timeline({ onComplete: go })
      .to(plane.current, { x: -4, y: 3, rotate: 8, duration: 0.18, ease: "power2.out" })
      .to(plane.current, { x: 140, y: -90, rotate: -18, scale: 0.6, opacity: 0, duration: 0.55, ease: "power2.in" });
  };

  // The confirmation types itself out
  useEffect(() => {
    const panel = sentPanel.current;
    if (!sent || !panel || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const line = panel.querySelector(".sent-line");
    const text = line.textContent;
    const tl = gsap.timeline();
    tl.from(panel.children, { y: 14, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power3.out" })
      .fromTo(line, { scrambleText: { text: " ", chars: "" } }, { duration: 1, ease: "none", scrambleText: { text, chars: "01<>/{}[]_-=+*", speed: 0.8 } }, 0.1);
    return () => tl.kill();
  }, [sent]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="page container contact has-dots">
      <HeroDots variant="page" />
      <Reveal className="cmd-head">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>./contact.sh</p>
          <SplitHeading as="h1" text="Let's build something." />
          <p className="cmd-sub">
            Open for projects, collaborations and friendly chats. I usually reply within 24 hours.
          </p>
        </div>
      </Reveal>

      <div className="contact-grid">
        {/* ── Details ── */}
        <aside className="contact-side">
          <Reveal className="window">
            <div className="window-bar">
              <i className="fa-regular fa-file-lines tone-blue" aria-hidden="true" />
              <span className="window-title" style={{ textAlign: "left" }}>contact.txt</span>
            </div>
            <div className="window-body contact-info">
              <p className="status live pulse contact-avail">available for new projects</p>

              <div className="info-row stagger-item" style={{ "--i": 0 }}>
                <span className="tk-key">email</span>
                <div className="info-val">
                  <a href={`mailto:${SITE.email}`} data-decode>{SITE.email}</a>
                  <button className="copy-btn" onClick={copyEmail} aria-label="Copy email address">
                    <i className={copied ? "fa-solid fa-check" : "fa-regular fa-copy"} />
                  </button>
                </div>
              </div>
              <div className="info-row stagger-item" style={{ "--i": 1 }}>
                <span className="tk-key">whatsapp</span>
                <div className="info-val">
                  <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" data-decode>{SITE.phone}</a>
                </div>
              </div>
              <div className="info-row stagger-item" style={{ "--i": 2 }}>
                <span className="tk-key">location</span>
                <div className="info-val"><span className="tk-str" data-decode>{SITE.location}</span></div>
              </div>
              <div className="info-row stagger-item" style={{ "--i": 3 }}>
                <span className="tk-key">local time</span>
                <div className="info-val">
                  <span className="tk-str local-time">{localTime}</span>
                  <span className="dim">WAT (UTC+1)</span>
                </div>
              </div>
              <div className="info-row stagger-item" style={{ "--i": 4 }}>
                <span className="tk-key">response</span>
                <div className="info-val"><span className="tk-str" data-decode>~24 hours</span></div>
              </div>
            </div>
          </Reveal>

          <Reveal className="socials" delay={80}>
            {SOCIALS.map((s, i) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="social stagger-item" style={{ "--i": i }}>
                <i className={s.icon} aria-hidden="true" />
                <span className="social-label">{s.label}</span>
                <span className="social-handle">{s.handle}</span>
                <i className="fa-solid fa-arrow-up-right-from-square social-arrow" aria-hidden="true" />
              </a>
            ))}
          </Reveal>
        </aside>

        {/* ── Form ── */}
        <Reveal className="window contact-form-window" delay={120}>
          <div className="window-bar">
            <span className="dots"><i /><i /><i /></span>
            <span className="window-title">new-message — zsh</span>
          </div>

          <div className="window-body">
            {sent ? (
              <div className="sent" ref={sentPanel}>
                <p className="code">
                  <span className="tk-prompt">❯</span> ./send --message{"\n"}
                  <span className="accent sent-line">✓ opening your email app with the message ready to send…</span>
                </p>
                <p className="sent-note">
                  Nothing opened? Email me directly at{" "}
                  <a href={`mailto:${SITE.email}`} className="fact-link">{SITE.email}</a>{" "}
                  or reach me on <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="fact-link">WhatsApp</a>.
                </p>
                <div className="sent-actions">
                  <button className="btn" onClick={copyEmail}>
                    <i className={copied ? "fa-solid fa-check" : "fa-regular fa-copy"} /> {copied ? "Copied" : "Copy email"}
                  </button>
                  <button className="btn btn-ghost" onClick={() => { setSent(false); setForm(EMPTY); }}>
                    <i className="fa-solid fa-rotate-left" /> New message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="term-form">
                <div className="term-row">
                  <label className="term-field stagger-item" style={{ "--i": 0 }}>
                    <span className="term-label"><span className="tk-prompt">?</span> name:</span>
                    <input value={form.name} onChange={update("name")} placeholder="Ada Lovelace" autoComplete="name" required />
                  </label>
                  <label className="term-field stagger-item" style={{ "--i": 1 }}>
                    <span className="term-label"><span className="tk-prompt">?</span> email:</span>
                    <input type="email" value={form.email} onChange={update("email")} placeholder="ada@example.com" autoComplete="email" required />
                  </label>
                </div>

                <label className="term-field stagger-item" style={{ "--i": 2 }}>
                  <span className="term-label"><span className="tk-prompt">?</span> subject:</span>
                  <input value={form.subject} onChange={update("subject")} placeholder="Project inquiry" />
                </label>

                <label className="term-field stagger-item" style={{ "--i": 3 }}>
                  <span className="term-label">
                    <span className="tk-prompt">?</span> message:
                    <span className="term-count">{form.message.length}/{MAX_MESSAGE}</span>
                  </span>
                  <textarea
                    value={form.message}
                    onChange={update("message")}
                    placeholder="Hey Jesse, I'd like to collaborate on…"
                    rows={7}
                    maxLength={MAX_MESSAGE}
                    required
                  />
                </label>

                <div className="term-submit">
                  <button type="submit" className="btn btn-primary" data-magnetic disabled={sending}>
                    <i className="fa-solid fa-paper-plane send-plane" ref={plane} /> {sending ? "Sending…" : "Send message"}
                  </button>
                  <span className="term-hint">opens in your email app</span>
                </div>
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
