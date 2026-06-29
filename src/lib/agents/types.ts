// =============================================================================
// Agent coalition types & base contract.
// =============================================================================
// Agents are the "team members" of the Creative OS. Each owns a domain and
// uses provider interfaces (via the AI accessor) — never concrete SDKs.
// This keeps agents model-agnostic: swap providers, agents keep working.
// =============================================================================

import { AI } from "@/lib/providers/registry";
import { db } from "@/lib/db";

export interface AgentContext {
  projectId: string;
  brandId?: string | null;
  brand?: BrandContext;
}

export interface BrandContext {
  name: string;
  colors: string[];
  fonts: string[];
  toneOfVoice?: string;
  ctaStyle?: string;
  captionStyle?: Record<string, unknown>;
  thumbnailStyle?: Record<string, unknown>;
}

export interface Observation {
  agentName: string;
  kind: "observation" | "improvement" | "warning";
  text: string;
  actionLabel?: string;
  actionType?: string;
  actionParams?: Record<string, unknown>;
}

export interface AgentAction {
  agentName: string;
  action: string;
  targetType: string;
  targetId?: string;
  rationale: string;
  params: Record<string, unknown>;
}

export interface ActionResult {
  decisionId: string;
  result: Record<string, unknown>;
  observations?: Observation[];
}

export interface Agent {
  readonly name: string;
  readonly domain: string;
  readonly description: string;
  /** Proactively critique the project from this agent's lens. */
  critique(ctx: AgentContext): Promise<Observation[]>;
}

// Helper: persist an AI decision to the audit log.
export async function recordDecision(
  ctx: AgentContext,
  agentName: string,
  action: string,
  rationale: string,
  params: Record<string, unknown>,
  result: Record<string, unknown>,
  providerId?: string,
  modelName?: string,
  targetType = "project",
  targetId?: string,
): Promise<string> {
  const decision = await db.aIDecision.create({
    data: {
      projectId: ctx.projectId,
      agentName,
      action,
      rationale,
      params: JSON.stringify(params),
      result: JSON.stringify(result),
      providerId: providerId ?? "zai-llm",
      modelName,
      targetType,
      targetId,
      status: "APPLIED",
    },
  });
  return decision.id;
}

// Helper: persist a proactive suggestion.
export async function recordSuggestion(
  ctx: AgentContext,
  obs: Observation,
): Promise<void> {
  await db.suggestion.create({
    data: {
      projectId: ctx.projectId,
      agentName: obs.agentName,
      kind: obs.kind,
      text: obs.text,
      actionLabel: obs.actionLabel,
      actionType: obs.actionType,
      actionParams: JSON.stringify(obs.actionParams ?? {}),
      status: "ACTIVE",
    },
  });
}

// Helper: load brand context from DB.
export async function loadBrandContext(
  brandId?: string | null,
): Promise<BrandContext | undefined> {
  if (!brandId) return undefined;
  const brand = await db.brandMemory.findUnique({ where: { id: brandId } });
  if (!brand) return undefined;
  return {
    name: brand.name,
    colors: JSON.parse(brand.colors || "[]"),
    fonts: JSON.parse(brand.fonts || "[]"),
    toneOfVoice: brand.toneOfVoice ?? undefined,
    ctaStyle: brand.ctaStyle ?? undefined,
    captionStyle: JSON.parse(brand.captionStyle || "{}"),
    thumbnailStyle: JSON.parse(brand.thumbnailStyle || "{}"),
  };
}

export { AI, db };
