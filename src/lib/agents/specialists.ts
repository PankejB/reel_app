// =============================================================================
// Specialist agents: ScriptWriter, BackgroundArtist, ThumbnailArtist,
// SEOExpert, VoiceArtist. Each uses provider interfaces only.
// =============================================================================

import { AI } from "@/lib/providers/registry";
import { db } from "@/lib/db";
import { recordDecision, type AgentContext, type BrandContext } from "./types";

// ---------------------------------------------------------------------------
// ScriptWriter — hooks, captions, CTAs in brand voice
// ---------------------------------------------------------------------------

export interface ScriptResult {
  hooks: string[];
  caption: string;
  cta: string;
  hashtags: string[];
}

export async function generateScript(
  ctx: AgentContext,
  brief: string,
  platform = "REEL",
): Promise<ScriptResult> {
  const llm = AI.llm();
  const brand = ctx.brand;
  const system = `You are a short-form content scriptwriter. Generate engaging, platform-optimized copy. Respond ONLY with JSON:
{
  "hooks": ["3 distinct opening hooks"],
  "caption": "an engaging caption (1-2 sentences)",
  "cta": "a clear call to action",
  "hashtags": ["8-12 relevant hashtags without the # symbol"]
}`;
  const user = `Brief: ${brief}
Platform: ${platform}
${brand ? `Brand voice: ${brand.toneOfVoice ?? "engaging"}. Brand name: ${brand.name}.` : "No brand context."}`;

  const res = await llm.chat(
    [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    { temperature: 0.85, maxTokens: 700 },
  );

  const result = parseJson<ScriptResult>(res.content, {
    hooks: [],
    caption: "",
    cta: "",
    hashtags: [],
  });

  await recordDecision(
    ctx,
    "ScriptWriter",
    "generate_script",
    `Generated ${result.hooks.length} hooks, caption, CTA, and ${result.hashtags.length} hashtags for ${platform}`,
    { brief, platform },
    { result },
    "zai-llm",
    res.model,
  );

  return result;
}

// ---------------------------------------------------------------------------
// BackgroundArtist — generates background images with brand style
// ---------------------------------------------------------------------------

export interface BackgroundResult {
  imageUrl: string;
  prompt: string;
  width: number;
  height: number;
}

export async function generateBackground(
  ctx: AgentContext,
  description: string,
  opts?: { width?: number; height?: number; referenceImage?: string },
): Promise<BackgroundResult> {
  const imageGen = AI.imageGen();
  if (!imageGen) throw new Error("No image generation provider available.");

  const brand = ctx.brand;
  const styledPrompt = brand
    ? `${description}. Premium professional photography aesthetic. ${brand.toneOfVoice ? `Mood: ${brand.toneOfVoice}.` : ""}`
    : `${description}. Premium professional photography aesthetic.`;

  const img = await imageGen.generate(styledPrompt, {
    width: opts?.width ?? 1080,
    height: opts?.height ?? 1920,
    referenceImage: opts?.referenceImage,
  });

  const result: BackgroundResult = {
    imageUrl: img.url,
    prompt: styledPrompt,
    width: img.width,
    height: img.height,
  };

  await recordDecision(
    ctx,
    "BackgroundArtist",
    "generate_background",
    `Generated a background: "${description.slice(0, 80)}"`,
    { description, ...opts },
    { imageUrl: img.url },
    "zai-image-gen",
    undefined,
    "project",
  );

  return result;
}

// ---------------------------------------------------------------------------
// ThumbnailArtist — generates thumbnail options
// ---------------------------------------------------------------------------

export interface ThumbnailResult {
  options: { url: string; prompt: string }[];
}

export async function generateThumbnails(
  ctx: AgentContext,
  topic: string,
  count = 3,
): Promise<ThumbnailResult> {
  const imageGen = AI.imageGen();
  if (!imageGen) throw new Error("No image generation provider available.");

  // First, ask the LLM to write `count` distinct thumbnail prompts.
  const llm = AI.llm();
  const brand = ctx.brand;
  const promptRes = await llm.chat(
    [
      {
        role: "system",
        content: `You write thumbnail prompts for an AI image generator. Respond ONLY with a JSON array of ${count} distinct prompt strings. Each prompt should be vivid, specific, and optimized for short-form content thumbnails (vertical, bold, eye-catching).${brand ? ` Brand style: ${brand.toneOfVoice ?? ""}` : ""}`,
      },
      { role: "user", content: `Topic: ${topic}` },
    ],
    { temperature: 0.9, maxTokens: 500 },
  );
  const prompts = parseJson<string[]>(promptRes.content, [
    `Bold eye-catching thumbnail about ${topic}, dramatic lighting, vibrant colors`,
  ]);
  const finalPrompts = prompts.slice(0, count);

  const options: { url: string; prompt: string }[] = [];
  for (const p of finalPrompts) {
    const img = await imageGen.generate(p, { width: 1080, height: 1920 });
    options.push({ url: img.url, prompt: p });
  }

  await recordDecision(
    ctx,
    "ThumbnailArtist",
    "generate_thumbnails",
    `Generated ${options.length} thumbnail options for "${topic}"`,
    { topic, count },
    { options: options.map((o) => ({ prompt: o.prompt })) },
    "zai-image-gen",
    undefined,
    "project",
  );

  return { options };
}

// ---------------------------------------------------------------------------
// SEOExpert — titles, descriptions, hashtags via web search + LLM
// ---------------------------------------------------------------------------

export interface SEOResult {
  title: string;
  description: string;
  hashtags: string[];
  trendingTopics: string[];
}

export async function generateSEO(
  ctx: AgentContext,
  topic: string,
  platform = "REEL",
): Promise<SEOResult> {
  const llm = AI.llm();
  const search = AI.search();

  let trendingTopics: string[] = [];
  if (search) {
    try {
      const results = await search.search(`${topic} trending 2025`, {
        maxResults: 5,
      });
      trendingTopics = results.map((r) => r.title).slice(0, 5);
    } catch {
      // search optional
    }
  }

  const res = await llm.chat(
    [
      {
        role: "system",
        content: `You are an SEO specialist for short-form content. Respond ONLY with JSON:
{
  "title": "an optimized, clickable title (under 60 chars)",
  "description": "a compelling description (1-2 sentences)",
  "hashtags": ["8-12 relevant hashtags without # symbol"],
  "trendingTopics": ["any trending topics to leverage"]
}`,
      },
      {
        role: "user",
        content: `Topic: ${topic}\nPlatform: ${platform}\nTrending context: ${trendingTopics.join("; ")}`,
      },
    ],
    { temperature: 0.7, maxTokens: 500 },
  );

  const result = parseJson<SEOResult>(res.content, {
    title: topic,
    description: "",
    hashtags: [],
    trendingTopics,
  });

  await recordDecision(
    ctx,
    "SEOExpert",
    "generate_seo",
    `Generated SEO pack for "${topic}" on ${platform}`,
    { topic, platform },
    { result },
    "zai-llm",
    res.model,
  );

  return result;
}

// ---------------------------------------------------------------------------
// VoiceArtist — generates voiceover from script
// ---------------------------------------------------------------------------

export interface VoiceoverResult {
  audioUrl: string;
  mimeType: string;
  text: string;
  voice?: string;
}

export async function generateVoiceover(
  ctx: AgentContext,
  text: string,
  voice?: string,
): Promise<VoiceoverResult> {
  const tts = AI.tts();
  if (!tts) throw new Error("No TTS provider available.");

  const audio = await tts.speak(text, { voice, format: "mp3" });

  const result: VoiceoverResult = {
    audioUrl: audio.url,
    mimeType: audio.mimeType,
    text,
    voice: audio.voice ?? voice,
  };

  await recordDecision(
    ctx,
    "VoiceArtist",
    "generate_voiceover",
    `Generated voiceover (${text.length} chars)${voice ? ` in voice "${voice}"` : ""}`,
    { textLength: text.length, voice },
    { audioUrl: audio.url },
    "zai-tts",
    undefined,
    "project",
  );

  return result;
}

// ---------------------------------------------------------------------------
// Caption generator (uses ASR if audio available, else LLM)
// ---------------------------------------------------------------------------

export interface CaptionResult {
  text: string;
  segments: { text: string; startMs: number; endMs: number }[];
  styledLines: string[];
}

export async function generateCaptions(
  ctx: AgentContext,
  source: { audioUrl?: string; brief?: string },
  language?: string,
): Promise<CaptionResult> {
  const asr = AI.asr();
  let transcript = "";
  let segments: { text: string; startMs: number; endMs: number }[] = [];

  if (source.audioUrl && asr) {
    const res = await asr.transcribe(source.audioUrl, {
      language,
      wordTimestamps: true,
    });
    transcript = res.text;
    segments = res.segments ?? [];
  } else {
    // No audio or no ASR — use LLM to draft captions from a brief.
    const llm = AI.llm();
    const res = await llm.chat(
      [
        {
          role: "system",
          content:
            "You are a caption writer. Write short, punchy on-screen captions for a short-form video. Respond ONLY with a JSON array of caption strings, each under 8 words.",
        },
        {
          role: "user",
          content: `Brief: ${source.brief ?? "a short-form lifestyle video"}`,
        },
      ],
      { temperature: 0.8, maxTokens: 300 },
    );
    const lines = parseJson<string[]>(res.content, ["Check this out!"]);
    transcript = lines.join(" ");
    segments = lines.map((text, i) => ({
      text,
      startMs: i * 2000,
      endMs: (i + 1) * 2000,
    }));
  }

  // Style captions into readable lines.
  const styledLines = segments.map((s) => s.text);

  const result: CaptionResult = { text: transcript, segments, styledLines };

  await recordDecision(
    ctx,
    "VideoEditor",
    "generate_captions",
    `Generated ${segments.length} caption segments`,
    { hadAudio: !!source.audioUrl, language },
    { segmentCount: segments.length },
    source.audioUrl && asr ? "zai-asr" : "zai-llm",
    undefined,
    "project",
  );

  return result;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function parseJson<T>(raw: string, fallback: T): T {
  let s = raw.trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1].trim();
  const first = s.search(/[[{]/);
  if (first === -1) return fallback;
  const isArr = s[first] === "[";
  const last = isArr ? s.lastIndexOf("]") : s.lastIndexOf("}");
  if (last === -1) return fallback;
  s = s.slice(first, last + 1);
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

export type { BrandContext };
