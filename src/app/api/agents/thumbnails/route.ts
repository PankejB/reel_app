// Thumbnail generation
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateThumbnails } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, topic, count } = await req.json();
    if (!projectId || !topic) return fail("projectId and topic required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateThumbnails(
      { projectId, brandId: project.brandId, brand },
      topic,
      count ?? 3,
    );
    return ok(result);
  } catch (err) {
    console.error("[thumbnails]", err);
    return fail(err instanceof Error ? err.message : "Thumbnail generation failed", 500);
  }
}
