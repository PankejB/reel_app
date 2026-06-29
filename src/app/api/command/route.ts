// Natural-language command interpretation.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../_helpers";
import { interpretIntent, suggestCommands } from "@/lib/agents/creative-director";
import { loadBrandContext } from "@/lib/agents/types";

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { intent, projectId } = await req.json();
    if (!intent) return fail("intent is required", 400);

    let brand;
    if (projectId) {
      const project = await db.project.findUnique({ where: { id: projectId } });
      brand = await loadBrandContext(project?.brandId);
    }

    const plan = await interpretIntent(intent, {
      projectId: projectId ?? "",
      brand,
    });
    return ok({ plan, intent });
  } catch (err) {
    console.error("[command]", err);
    return fail(err instanceof Error ? err.message : "Command failed", 500);
  }
}

// GET returns example command suggestions.
export async function GET() {
  ensureProviders();
  try {
    const suggestions = await suggestCommands({ projectId: "" });
    return ok(suggestions);
  } catch (err) {
    console.error("[command-suggest]", err);
    return ok([
      "Make this a viral reel",
      "Generate 5 hook options",
      "Create a luxury background",
      "Generate captions",
      "Create a YouTube Shorts version",
    ]);
  }
}
