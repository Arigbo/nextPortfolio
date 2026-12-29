import Image from "next/image";
import Link from "next/link";
import Tilt from "@/components/Tilt";
import CardSpotlight from "@/components/CardSpotlight";
import { projectPath } from "@/lib/projectsData";

/** Placeholder shown where a project has no real screenshot yet */
export function NoPreview({ project, className = "" }) {
  return (
    <div className={`no-preview ${className}`} role="img" aria-label={`No preview available for ${project.title}`}>
      <span className="no-preview-code mono">
        <span className="tk-prompt">❯</span> open ./{project.slug}{"\n"}
        <span className="tk-com">// {project.repo === "private" ? "private project — no public preview" : "preview coming soon"}</span>
      </span>
    </div>
  );
}

/** A project rendered as a folder-ish window: path bar, screenshot, summary — tilts in 3D toward the cursor. */
export default function ProjectCard({ project, priority = false }) {
  const live = Boolean(project.link);
  const extra = project.techStack.length - 4;

  return (
    <Tilt as={Link} href={projectPath(project)} className="pcard" data-cursor="View" max={5}>
      <CardSpotlight>
      <div className="pcard-bar">
        <i className="fa-solid fa-folder" aria-hidden="true" />
        <span className="pcard-path">{project.slug}/</span>
        <span className={`status ${live ? "live" : "wip"}`}>{live ? "live" : "private"}</span>
      </div>

      <div className="pcard-img">
        {project.imageUrl ? (
          <Image
            src={project.imageUrl}
            alt={`${project.title} preview`}
            width={project.imageSize.width}
            height={project.imageSize.height}
            sizes="(min-width: 1360px) 28vw, (min-width: 1000px) 360px, (min-width: 640px) 50vw, 100vw"
            priority={priority}
          />
        ) : (
          <NoPreview project={project} />
        )}
      </div>

      <div className="pcard-body">
        <div className="pcard-meta">
          <span className="pcard-cat">{project.category}</span>
        </div>
        <h3 className="pcard-title">{project.title}</h3>
        <p className="pcard-desc">{project.description}</p>
        <div className="tags">
          {project.techStack.slice(0, 4).map((t) => (
            <span key={t} className="tag">{t.toLowerCase()}</span>
          ))}
          {extra > 0 && <span className="tag plain">+{extra}</span>}
        </div>
        <span className="pcard-cta">
          open <span className="dim">--details</span> <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </span>
      </div>
      </CardSpotlight>
    </Tilt>
  );
}
