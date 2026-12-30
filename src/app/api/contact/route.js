import { checkContact, projectTitle, readReply, topicLabel } from "@/lib/contact";
import { SITE } from "@/lib/site";

// Resend's shared sender: works without a domain, but only delivers to the Resend account's own address
const FROM = "Portfolio <onboarding@resend.dev>";
const MAX_BODY = 20_000;

// A few tries per visitor every ten minutes (the form retries by itself when it gets no answer). Kept in memory, so it's a brake on spam, not a wall.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 8;
const recent = new Map();

function tooMany(ip) {
  const now = Date.now();
  for (const [key, times] of recent) if (now - times.at(-1) > WINDOW_MS) recent.delete(key);
  const times = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const fail = (status, error, extra) => Response.json({ error, ...extra }, { status });

function sameSite(request) {
  try {
    return new URL(request.headers.get("origin")).host === request.headers.get("host");
  } catch {
    return false;
  }
}

/**
 * Emails a contact-form message to me. Only answers 200 once the email service has accepted it,
 * and 504 when that isn't known. The form sends each message with its own `id`, so trying the
 * same message again (within 24 hours) never delivers it twice.
 */
export async function POST(request) {
  if (!sameSite(request)) return fail(403, "forbidden");

  const key = process.env.RESEND_API_KEY;
  if (!key) return fail(503, "not-set-up");

  let input;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) return fail(413, "too-long");
    input = JSON.parse(raw);
  } catch {
    return fail(400, "invalid");
  }

  // People can't see this field, so only a bot fills it in. Refused out loud: if it ever
  // catches a person, they see that nothing was sent and get the other ways to reach me.
  if (input?.leave_empty) return fail(400, "invalid");

  const { values, errors } = checkContact(input);
  if (Object.keys(errors).length) return fail(400, "invalid", { fields: errors });

  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown")) return fail(429, "too-many");

  const { email, phone } = readReply(values.reply);
  const topic = topicLabel(values.topic);
  const id = /^[\w-]{8,64}$/.test(input.id) ? input.id : null;
  const text = [
    values.message,
    "",
    "--",
    `Name: ${values.name}`,
    `Reply to: ${values.reply}`,
    phone ? `WhatsApp: https://wa.me/${phone}` : null,
    topic ? `About: ${topic}` : null,
    values.about ? `Project: ${projectTitle(values.about)}` : null,
    "",
    email ? "Press Reply to answer them." : "They left a phone number, so Reply won't reach them. Use the WhatsApp link.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        ...(id && { "Idempotency-Key": `contact/${id}` }),
      },
      body: JSON.stringify({
        from: FROM,
        to: [SITE.email],
        subject: `${topic || "Portfolio message"}: ${values.name}`,
        text,
        ...(email && { reply_to: email }),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) return Response.json({ sent: true });
    // The reason only, never the visitor's message
    console.error("Contact email refused", res.status, (await res.text()).slice(0, 300));
    // 409: the first try of this message is still going through. 5xx: their side broke midway.
    return res.status === 409 || res.status >= 500 ? fail(504, "unconfirmed") : fail(502, "not-sent");
  } catch (error) {
    console.error("Contact email unconfirmed", error?.name);
    return fail(504, "unconfirmed");
  }
}
