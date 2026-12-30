import Reveal from "@/components/Reveal";
import SplitHeading from "@/components/SplitHeading";
import HeroDots from "@/components/HeroDots";
import ContactForm from "@/components/ContactForm";
import CopyEmail from "@/components/CopyEmail";
import { SITE, SOCIALS } from "@/lib/site";
import "@/styles/contact.scss";

const NEXT = ["I read your message myself.", "I reply, usually within 24 hours.", "We work out what you need and how to start."];

export default function ClientContact({ direct }) {
  return (
    <div className="page container contact has-dots">
      <HeroDots variant="page" />
      <Reveal className="cmd-head">
        <div>
          <p className="cmd-line"><span className="tk-prompt">❯</span>./contact.sh</p>
          <SplitHeading as="h1" text="Tell me what you need." />
          <p className="cmd-sub">
            A few lines is enough. {direct ? "It comes straight to my inbox." : "It comes straight to me on WhatsApp or by email."}
          </p>
        </div>
      </Reveal>

      <div className="contact-grid">
        <Reveal className="window contact-form-window">
          <div className="window-body">
            <ContactForm direct={direct} />
          </div>
        </Reveal>

        <Reveal as="aside" className="contact-side" delay={80} aria-label="Other ways to reach me">
          <div className="contact-block">
            <h2>Rather just chat?</h2>
            <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-lg contact-chat">
              <i className="fa-brands fa-whatsapp" aria-hidden="true" /> Message me on WhatsApp
            </a>
            <div className="contact-mail"><CopyEmail /></div>
          </div>

          <div className="contact-block">
            <h2>What happens next</h2>
            <ol className="contact-next">
              {NEXT.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>

          <p className="contact-links">
            {SOCIALS.slice(0, 2).map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="fact-link">
                <i className={s.icon} aria-hidden="true" /> {s.label}
              </a>
            ))}
          </p>
        </Reveal>
      </div>
    </div>
  );
}
