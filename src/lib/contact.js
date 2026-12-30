// The contact form's rules, shared by the page and the server so both agree on what a good message is.
import { allProjects } from "@/lib/projectsData";

export const TOPICS = [
  {
    id: "role",
    label: "A job or contract",
    icon: "fa-solid fa-briefcase",
    ask: "Tell me about the role",
    placeholder: "The company, what you're building, and whether it's full-time or contract…",
  },
  {
    id: "project",
    label: "Something to build",
    icon: "fa-solid fa-hammer",
    ask: "What do you want built or fixed?",
    placeholder: "What it should do, who it's for, and when you need it…",
  },
  {
    id: "collab",
    label: "A collaboration",
    icon: "fa-solid fa-people-group",
    ask: "What's the idea?",
    placeholder: "What you're making, and where you'd like my help…",
  },
  {
    id: "other",
    label: "Something else",
    icon: "fa-regular fa-comment",
    ask: "What's on your mind?",
    placeholder: "Ask me anything…",
  },
];

export const LIMITS = { name: 80, reply: 120, message: 3000 };

const EMAIL = /^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"().]{2,}$/;

/** "ada@example.com" → email; "+44 7700 900123" → phone (digits only); anything else → null */
export function readReply(text) {
  const value = text.trim();
  if (EMAIL.test(value)) return { email: value };
  if (/^(\+|00)[\d\s().-]+$/.test(value)) {
    const phone = value.replace(/\D/g, "").replace(/^00/, "");
    if (phone.length >= 8 && phone.length <= 15) return { phone };
  }
  return null;
}

/** Clean up what was typed and say, per field, what still needs fixing. */
export function checkContact(input) {
  const text = (key) => (typeof input?.[key] === "string" ? input[key].trim() : "");
  const values = {
    topic: TOPICS.some((t) => t.id === input?.topic) ? input.topic : "",
    about: allProjects.some((p) => p.slug === input?.about) ? input.about : "",
    name: text("name").replace(/\s+/g, " "),
    reply: text("reply"),
    message: text("message"),
  };

  const errors = {};
  if (!values.message) errors.message = "Write a line or two so I know what you need.";
  else if (values.message.length > LIMITS.message) errors.message = `Please keep it under ${LIMITS.message} characters.`;
  if (!values.name) errors.name = "What should I call you?";
  else if (values.name.length > LIMITS.name) errors.name = "That name is too long.";
  if (!values.reply) errors.reply = "Without this I can't reply to you.";
  else if (values.reply.length > LIMITS.reply || !readReply(values.reply)) {
    errors.reply = /^[\d\s().+-]+$/.test(values.reply)
      ? "Start the number with its country code, like +234."
      : "That doesn't look like an email address or a phone number.";
  }
  return { values, errors };
}

export const topicLabel = (id) => TOPICS.find((t) => t.id === id)?.label ?? "";
export const projectTitle = (slug) => allProjects.find((p) => p.slug === slug)?.title ?? "";
