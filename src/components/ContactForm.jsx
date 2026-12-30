"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import { LIMITS, TOPICS, checkContact, projectTitle } from "@/lib/contact";
import { SITE } from "@/lib/site";

const EMPTY = { topic: "", about: "", message: "", name: "", reply: "" };
const DRAFT = "contact-draft";
const COUNT_FROM = LIMITS.message - 500; // the counter only matters near the limit
const TRIES = 3;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const newId = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Post the message, trying again when no clear answer comes back: the reply can get lost after
 * the message has gone. The `id` stops a repeat from arriving twice. Returns "sent", "refused",
 * "too-many", "offline" or "unsure".
 */
async function deliver(message) {
  let unsure = false;
  for (let i = 0; i < TRIES; i++) {
    if (i) await wait(1500 * i);
    if (navigator.onLine === false) return unsure ? "unsure" : "offline";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(12_000),
      });
      if (res.ok) return "sent";
      if (res.status < 500 || res.status === 502 || res.status === 503) {
        return unsure ? "unsure" : res.status === 429 ? "too-many" : "refused";
      }
    } catch {}
    unsure = true;
  }
  return "unsure";
}

const REASONS = {
  "too-many": "That's several messages in a few minutes, so this one wasn't sent.",
  offline: "You seem to be offline, so this wasn't sent.",
  refused: "Something went wrong on my side, so this wasn't sent.",
  unsure: "I couldn't confirm that this reached me.",
};

/** What gets typed for them when they continue in WhatsApp or their email app */
const written = ({ message, name, about }) =>
  [message.trim(), about && `(About ${projectTitle(about)})`, name.trim() && `- ${name.trim()}`].filter(Boolean).join("\n\n");

export const whatsappLink = (form) => {
  const text = form ? written(form) : "";
  return text ? `${SITE.whatsapp}?text=${encodeURIComponent(text)}` : SITE.whatsapp;
};

const mailLink = (form) => {
  const subject = TOPICS.find((t) => t.id === form.topic)?.label ?? "Hello from your portfolio";
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(written(form))}`;
};

/**
 * The contact form. With `direct`, the message goes straight to my inbox through /api/contact.
 * Without it (no email key on the server) it says so, and hands the message to WhatsApp or email.
 */
export default function ContactForm({ direct }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed | handed
  const [reason, setReason] = useState("");
  const loaded = useRef(false);
  const formEl = useRef(null);
  const plane = useRef(null);
  const panel = useRef(null);
  const trap = useRef(null);
  const outgoing = useRef({ text: "", id: "" }); // the same words keep the same id, however often they're sent

  // Pick up an unfinished message, then what the link that led here says it's about
  useEffect(() => {
    let draft = {};
    try {
      draft = JSON.parse(sessionStorage.getItem(DRAFT)) ?? {};
    } catch {}
    const params = new URLSearchParams(window.location.search);
    const asked = params.get("for") === "hire" ? "role" : params.get("for");
    const about = params.get("about");
    setForm((f) => ({
      ...f,
      ...draft,
      ...(TOPICS.some((t) => t.id === asked) && { topic: asked }),
      // a new link replaces the project an older one left behind
      ...((asked || about) && { about: projectTitle(about) ? about : "" }),
    }));
    loaded.current = true;
  }, []);

  // Keep it for this tab, so a reload or a look around the site loses nothing
  useEffect(() => {
    if (!loaded.current) return;
    try {
      if (status === "sent") sessionStorage.removeItem(DRAFT);
      else sessionStorage.setItem(DRAFT, JSON.stringify(form));
    } catch {}
  }, [form, status]);

  // Move focus to what just appeared, so screen readers and keyboards follow
  useEffect(() => {
    if (status === "sent" || status === "failed" || status === "handed") panel.current?.focus();
  }, [status]);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _gone, ...rest }) => rest);
  };

  /** Show what's missing and go to the first of it. True when the message can go. */
  const ready = (fields) => {
    const found = checkContact(form).errors;
    const mine = Object.fromEntries(fields.filter((f) => found[f]).map((f) => [f, found[f]]));
    setErrors(mine);
    const first = Object.keys(mine)[0];
    if (first) formEl.current?.querySelector(`[name="${first}"]`)?.focus();
    return !first;
  };

  const send = async () => {
    if (status === "sending" || !ready(["message", "name", "reply"])) return;
    setStatus("sending");
    const text = JSON.stringify(form);
    if (outgoing.current.text !== text) outgoing.current = { text, id: newId() };
    const result = await deliver({ ...form, id: outgoing.current.id, leave_empty: trap.current?.value ?? "" });
    if (result === "sent") {
      // The plane leaves only once the message really has
      if (plane.current && !reduced()) {
        await gsap.to(plane.current, { x: 120, y: -70, rotate: -16, opacity: 0, duration: 0.45, ease: "power2.in" });
      }
      return setStatus("sent");
    }
    setReason(result);
    setStatus("failed");
  };

  const submit = (e) => {
    e.preventDefault();
    if (direct) send();
    else if (ready(["message"])) {
      window.open(whatsappLink(form), "_blank", "noopener,noreferrer");
      setStatus("handed");
    }
  };

  const topic = TOPICS.find((t) => t.id === form.topic) ?? TOPICS.at(-1);
  const left = LIMITS.message - form.message.length;

  if (status === "sent") {
    return (
      <div className="ask-done" ref={panel} tabIndex={-1} role="status">
        <span className="ask-done-mark" aria-hidden="true"><i className="fa-solid fa-check" /></span>
        <h2>Thanks, {form.name.trim().split(/\s+/)[0]}. It's on its way.</h2>
        <p>
          I'll reply to <strong>{form.reply.trim()}</strong>, usually within 24 hours.
        </p>
        <div className="ask-actions">
          <Link href="/projects" className="btn btn-primary">Try my projects</Link>
          <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>
            Wrong address? Fix it and resend
          </button>
        </div>
      </div>
    );
  }

  const invalid = (key) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `ask-${key}-error` : undefined,
  });
  const error = (key) => errors[key] && <span className="ask-error" id={`ask-${key}-error`}>{errors[key]}</span>;

  return (
    <form className="ask" ref={formEl} onSubmit={submit} noValidate>
      <fieldset className="ask-topics">
        <legend className="ask-label">What is it about?</legend>
        {TOPICS.map((t) => (
          <label key={t.id} className="ask-topic">
            <input type="radio" name="topic" value={t.id} checked={form.topic === t.id} onChange={() => set("topic", t.id)} />
            <span><i className={t.icon} aria-hidden="true" /> {t.label}</span>
          </label>
        ))}
      </fieldset>

      {form.about && (
        <p className="ask-about">
          About <strong>{projectTitle(form.about)}</strong>
          <button type="button" onClick={() => set("about", "")} aria-label={`Remove ${projectTitle(form.about)} from this message`}>
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </p>
      )}

      <div className="ask-field">
        <label className="ask-label" htmlFor="ask-message">{topic.ask}</label>
        <textarea
          id="ask-message"
          name="message"
          rows={6}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder={topic.placeholder}
          maxLength={LIMITS.message}
          {...invalid("message")}
        />
        {error("message")}
        {form.message.length > COUNT_FROM && <span className="ask-count">{left} characters left</span>}
      </div>

      <div className={direct ? "ask-row" : undefined}>
        <div className="ask-field">
          <label className="ask-label" htmlFor="ask-name">Your name</label>
          <input
            id="ask-name"
            name="name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            maxLength={LIMITS.name}
            {...invalid("name")}
          />
          {error("name")}
        </div>

        {direct && (
          <div className="ask-field">
            <label className="ask-label" htmlFor="ask-reply">Your email or WhatsApp</label>
            <input
              id="ask-reply"
              name="reply"
              value={form.reply}
              onChange={(e) => set("reply", e.target.value)}
              placeholder="you@company.com or +44…"
              autoComplete="email"
              inputMode="email"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={LIMITS.reply}
              {...invalid("reply")}
            />
            {error("reply")}
          </div>
        )}
      </div>

      {/* Hidden from people and screen readers; only bots fill it in */}
      <input ref={trap} className="ask-trap" name="leave_empty" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      {status === "failed" && (
        <div className="ask-notice is-bad" ref={panel} tabIndex={-1} role="alert">
          <p>
            <strong>{REASONS[reason]}</strong> Your message is still here.{" "}
            {reason === "unsure" ? "It's safe to try again: I won't get it twice. Or send it another way:" : "Try again, or send it another way:"}
          </p>
          <div className="ask-actions">
            <a href={whatsappLink(form)} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
              <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Send on WhatsApp
            </a>
            <a href={mailLink(form)} className="btn btn-sm">
              <i className="fa-regular fa-envelope" aria-hidden="true" /> Send by email
            </a>
          </div>
        </div>
      )}

      {status === "handed" && (
        <div className="ask-notice" ref={panel} tabIndex={-1} role="status">
          <p><strong>One more tap.</strong> Your message is written in the app that opened. Press send there and I'll get it. Nothing opened? Try the other button below.</p>
        </div>
      )}

      <div className="ask-actions">
        <button type="submit" className="btn btn-primary btn-lg ask-send" data-magnetic disabled={status === "sending"}>
          {direct ? (
            <><i className="fa-solid fa-paper-plane" ref={plane} aria-hidden="true" /> {status === "sending" ? "Sending…" : status === "failed" ? "Try again" : "Send message"}</>
          ) : (
            <><i className="fa-brands fa-whatsapp" aria-hidden="true" /> Send on WhatsApp</>
          )}
        </button>
        {!direct && (
          <a
            href={mailLink(form)}
            className="btn btn-lg"
            onClick={(e) => {
              if (!ready(["message"])) return e.preventDefault();
              setStatus("handed");
            }}
          >
            <i className="fa-regular fa-envelope" aria-hidden="true" /> Send by email
          </a>
        )}
      </div>
    </form>
  );
}
