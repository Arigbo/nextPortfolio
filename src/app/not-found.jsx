import Link from "next/link";
import HeroDots from "@/components/HeroDots";
import ProximityText from "@/components/ProximityText";

export const metadata = {
  title: "404 — Not Found",
};

export default function NotFound() {
  return (
    <div className="page container not-found has-dots">
      <HeroDots variant="page" />
      {/* move the cursor over it: the digits thicken (React Bits VariableProximity); click the dots for a ripple */}
      <ProximityText as="p" className="nf-code" text="404" from={500} to={900} radius={220} aria-hidden="true" />

      <div className="window empty-state">
        <div className="window-bar">
          <span className="dots"><i /><i /><i /></span>
          <span className="window-title">zsh — 404</span>
        </div>
        <div className="window-body">
          <p className="code">
            <span className="tk-prompt">❯</span> cd ./this-page{"\n"}
            <span className="err" data-decode>cd: no such file or directory</span>{"\n"}
            <span className="tk-com">// the page you were looking for doesn&apos;t exist or has moved.</span>
          </p>
          <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
            <Link href="/" className="btn btn-primary" data-magnetic>
              <i className="fa-solid fa-house" /> Back home
            </Link>
            <Link href="/projects" className="btn">
              See projects
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
