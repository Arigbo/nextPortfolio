import { SITE } from "@/lib/site";

/**
 * The resume, as the PDF people download and as page images for the in-site
 * preview (browsers on phones can't show a PDF inside a page).
 * After replacing public/Resume.pdf, re-render the pages into public/resume/
 * (e.g. pypdfium2 at scale 2 → WebP) and update this list.
 */
export const RESUME = {
  file: SITE.resume,
  fileName: "Arigbo-Jesse-Resume.pdf",
  pages: [
    { src: "/resume/page-1.webp", width: 1224, height: 1584 },
    { src: "/resume/page-2.webp", width: 1224, height: 1584 },
  ],
};

/** Open the resume preview, growing it out of the element that was clicked */
export function openResume(event) {
  event?.preventDefault?.();
  const r = event?.currentTarget?.getBoundingClientRect?.();
  window.dispatchEvent(
    new CustomEvent("resume:open", {
      detail: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null,
    })
  );
}
