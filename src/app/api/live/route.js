import { allProjects } from "@/lib/projectsData";

// Checked at most every 10 minutes, then served from cache
export const dynamic = "force-static";
export const revalidate = 600;

/** Is the site up, and which other sites may show it in a frame? (`allow: null` means any) */
async function check(url) {
  try {
    const res = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return { up: false };
    const rule = (res.headers.get("content-security-policy") ?? "").match(/frame-ancestors([^;,]*)/i);
    if (rule) return { up: true, allow: rule[1].trim().split(/\s+/) };
    return { up: true, allow: res.headers.has("x-frame-options") ? [] : null };
  } catch {
    return { up: false };
  }
}

/** Tells LivePreview which projects can be shown live right now, by slug. */
export async function GET() {
  const live = allProjects.filter((p) => p.livePreview && p.link);
  const results = await Promise.all(live.map(async (p) => [p.slug, await check(p.link)]));
  return Response.json(Object.fromEntries(results));
}
