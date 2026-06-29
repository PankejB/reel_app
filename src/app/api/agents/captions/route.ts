// Caption generation (ASR or LLM-drafted)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateCaptions } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, audioUrl, brief, language } = await req.json();
    if (!projectId) return fail("projectId required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateCaptions(
      { projectId, brandId: project.brandId, brand },
      { audioUrl, brief },
      language,
    );
    return ok(result);
  } catch (err) {
    console.error("[captions]", err);
    return fail(err instanceof Error ? err.message : "Caption generation failed", 500);
  }
}
