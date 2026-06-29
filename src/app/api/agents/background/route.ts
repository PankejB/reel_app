// Background generation
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateBackground } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, description, width, height, referenceImage } = await req.json();
    if (!projectId || !description) return fail("projectId and description required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateBackground(
      { projectId, brandId: project.brandId, brand },
      description,
      { width, height, referenceImage },
    );
    return ok(result);
  } catch (err) {
    console.error("[background]", err);
    return fail(err instanceof Error ? err.message : "Background generation failed", 500);
  }
}
