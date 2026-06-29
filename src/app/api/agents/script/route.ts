// Script generation
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateScript } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, brief, platform } = await req.json();
    if (!projectId || !brief) return fail("projectId and brief required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateScript(
      { projectId, brandId: project.brandId, brand },
      brief,
      platform ?? "REEL",
    );
    return ok(result);
  } catch (err) {
    console.error("[script]", err);
    return fail(err instanceof Error ? err.message : "Script generation failed", 500);
  }
}
