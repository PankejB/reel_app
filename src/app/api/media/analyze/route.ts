// Analyze a media asset using VLM/Video agents.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { analyzeMedia } from "@/lib/agents/media-analyst";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { mediaId, projectId } = await req.json();
    if (!mediaId || !projectId) return fail("mediaId and projectId required", 400);

    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);

    const brand = await loadBrandContext(project.brandId);
    const result = await analyzeMedia(
      { projectId, brandId: project.brandId, brand },
      mediaId,
    );
    return ok(result);
  } catch (err) {
    console.error("[analyze]", err);
    return fail(err instanceof Error ? err.message : "Analysis failed", 500);
  }
}
