// =============================================================================
// Creative Director agent — the orchestrator.
// Interprets natural-language intent into a structured plan and routes to
// specialist agents. Uses the LLM provider interface only.
// =============================================================================

import { AI } from "@/lib/providers/registry";
import type { AgentContext } from "./types";

export interface InterpretedIntent {
  understood: boolean;
  objective: string;
  summary: string;
  steps: PlanStep[];
  estimatedMs: number;
  confidence: number;
}

export interface PlanStep {
  agent: string; // "VideoEditor" | "BackgroundArtist" | "ScriptWriter" | ...
  action: string; // "analyze_media" | "generate_background" | ...
  description: string;
  capability: string; // "llm.chat" | "image.generate" | ...
  params: Record<string, unknown>;
}

const SYSTEM_PROMPT = `You are the Creative Director of SocialVibe AI Studio, an AI Creative Operating System for short-form content.

Your job: interpret the user's natural-language intent and produce a concrete execution plan that specialist AI agents will carry out.

Available specialist agents and their domains:
- VideoEditor: analyzes media, selects clips, trims silence, paces for retention
- BackgroundArtist: isolates subjects, generates/replaces backgrounds
- FashionExpert: preserves garment/product detail (fabric, color, embroidery, jewelry)
- ScriptWriter: generates hooks, captions, CTAs in brand voice
- VoiceArtist: generates voiceovers (TTS)
- ThumbnailArtist: generates thumbnails
- MarketingExpert: platform-specific adaptations, trending formats
- BrandManager: enforces brand identity consistency
- SEOExpert: hashtags, titles, descriptions
- AnalyticsAdvisor: interprets performance, suggests improvements

Available AI capabilities (the system routes these to whatever provider is active — local or cloud):
- llm.chat: text generation / reasoning
- vlm.understand: image analysis
- image.generate: image creation
- asr.transcribe: speech to text (captions)
- tts.speak: text to speech (voiceover)
- video.understand: video analysis
- web.search: real-time web search

Respond ONLY with valid JSON matching this schema:
{
  "understood": boolean,
  "objective": string (one-line restatement of the goal),
  "summary": string (2-3 sentence plain-language plan the user will approve),
  "steps": [
    {
      "agent": "AgentName",
      "action": "snake_case_action",
      "description": "what this step does, in plain language",
      "capability": "llm.chat",
      "params": { ... any parameters ... }
    }
  ],
  "estimatedMs": number (rough estimate, 30000-300000),
  "confidence": number (0-1)
}

Keep plans focused (2-6 steps). Prefer the simplest path that achieves the intent.`;

export async function interpretIntent(
  intent: string,
  ctx: AgentContext,
): Promise<InterpretedIntent> {
  const llm = AI.llm();
  const brandLine = ctx.brand
    ? `Brand context: ${ctx.brand.name}, tone: ${ctx.brand.toneOfVoice ?? "not specified"}.`
    : "No brand context yet.";

  const res = await llm.chat(
    [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `User intent: "${intent}"\n\n${brandLine}\n\nProduce the execution plan JSON.`,
      },
    ],
    { temperature: 0.4, maxTokens: 1200 },
  );

  return parseIntentJson(res.content);
}

function parseIntentJson(raw: string): InterpretedIntent {
  // Tolerant extraction: find the first { ... } block.
  let jsonStr = raw.trim();
  const fence = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) jsonStr = fence[1].trim();
  const first = jsonStr.indexOf("{");
  const last = jsonStr.lastIndexOf("}");
  if (first !== -1 && last !== -1) jsonStr = jsonStr.slice(first, last + 1);

  try {
    const parsed = JSON.parse(jsonStr);
    return {
      understood: parsed.understood ?? true,
      objective: parsed.objective ?? "Execute the user's request",
      summary: parsed.summary ?? "",
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      estimatedMs: parsed.estimatedMs ?? 60000,
      confidence: parsed.confidence ?? 0.7,
    };
  } catch {
    return {
      understood: false,
      objective: "Could not parse the plan",
      summary:
        "I understood your request but could not formalize a plan. Could you rephrase?",
      steps: [],
      estimatedMs: 0,
      confidence: 0,
    };
  }
}

// Generate example command suggestions based on the project state.
export async function suggestCommands(
  ctx: AgentContext,
): Promise<string[]> {
  const llm = AI.llm();
  const res = await llm.chat(
    [
      {
        role: "system",
        content:
          "You suggest 5 short, concrete natural-language commands a creator might use in an AI content studio. Respond with a JSON array of strings only.",
      },
      {
        role: "user",
        content:
          "Suggest 5 diverse example commands spanning analysis, editing, captions, background, and export. Each under 8 words.",
      },
    ],
    { temperature: 0.9, maxTokens: 300 },
  );
  try {
    const match = res.content.match(/\[[\s\S]*\]/);
    if (match) return JSON.parse(match[0]);
  } catch {
    /* fall through */
  }
  return [
    "Make this a viral reel",
    "Generate 5 hook options",
    "Create a luxury background",
    "Generate captions",
    "Create a YouTube Shorts version",
  ];
}
