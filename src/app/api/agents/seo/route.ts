// SEO pack generation
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../../_helpers";
import { generateSEO } from "@/lib/agents/specialists";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, topic, platform } = await req.json();
    if (!projectId || !topic) return fail("projectId and topic required", 400);
    const project = await db.project.findUnique({ where: { id: projectId } });
    if (!project) return fail("Project not found", 404);
    const brand = await loadBrandContext(project.brandId);
    const result = await generateSEO(
      { projectId, brandId: project.brandId, brand },
      topic,
      platform ?? "REEL",
    );
    return ok(result);
  } catch (err) {
    console.error("[seo]", err);
    return fail(err instanceof Error ? err.message : "SEO generation failed", 500);
  }
}
