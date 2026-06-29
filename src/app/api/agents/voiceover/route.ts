// Voiceover generation (TTS)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateVoiceover } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, text, voice } = await req.json();
    if (!projectId || !text) return fail("projectId and text required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateVoiceover(
      { projectId, brandId: project.brandId, brand },
      text,
      voice,
    );
    return ok(result);
  } catch (err) {
    console.error("[voiceover]", err);
    return fail(err instanceof Error ? err.message : "Voiceover generation failed", 500);
  }
}
