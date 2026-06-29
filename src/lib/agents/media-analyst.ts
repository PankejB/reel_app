// =============================================================================
// Media Analysis agent — uses VLM (images) and Video Understanding (video)
// to analyze imported media and surface observations.
// =============================================================================

import { AI } from "@/lib/providers/registry";
import { db } from "@/lib/db";
import { recordDecision, recordSuggestion, type AgentContext, type Observation } from "./types";
import { readFileSync, existsSync } from "fs";
import { join, isAbsolute } from "path";

export interface AnalysisResult {
  summary: string;
  scenes: { timecode: string; description: string }[];
  highlights: string[];
  issues: string[];
  suggestedHooks: string[];
  productDetails?: string[];
}

export async function analyzeMedia(
  ctx: AgentContext,
  mediaId: string,
): Promise<AnalysisResult> {
  const media = await db.mediaAsset.findUnique({ where: { id: mediaId } });
  if (!media) throw new Error("Media not found.");

  await db.mediaAsset.update({
    where: { id: mediaId },
    data: { analysisStatus: "RUNNING" },
  });

  let result: AnalysisResult;

  if (media.type === "IMAGE") {
    const vlm = AI.vlm();
    if (!vlm) throw new Error("No vision provider available.");
    const imageUrl = await resolveDataUrl(media.url);
    const prompt = `You are a creative director analyzing this image for a short-form content piece. Respond ONLY with JSON:
{
  "summary": "one-paragraph description of the image",
  "scenes": [{"timecode": "0:00", "description": "..."}],
  "highlights": ["notable visual strengths worth featuring"],
  "issues": ["quality problems: lighting, composition, etc."],
  "suggestedHooks": ["3 catchy opening lines for a reel using this image"],
  "productDetails": ["if apparel/fashion/product: list details to preserve — fabric, color, embroidery, jewelry, etc. If not applicable, empty array"]
}`;
    const res = await vlm.understand([imageUrl], prompt, { thinking: false });
    result = parseAnalysis(res.content);
  } else if (media.type === "VIDEO") {
    const video = AI.video();
    if (!video) {
      // Fallback: use VLM on a poster frame if video understanding unavailable.
      result = {
        summary: "Video analysis requires a video understanding provider.",
        scenes: [],
        highlights: [],
        issues: [],
        suggestedHooks: [],
      };
    } else {
      const prompt = `You are a creative director analyzing this video for short-form content. Respond ONLY with JSON:
{
  "summary": "one-paragraph description of the video content",
  "scenes": [{"timecode": "0:00", "description": "scene description"}],
  "highlights": ["best moments worth featuring"],
  "issues": ["quality or pacing problems"],
  "suggestedHooks": ["3 catchy opening lines"]
}`;
      const res = await video.understand(media.url, prompt);
      result = parseAnalysis(res.content);
    }
  } else {
    result = {
      summary: "Unsupported media type for analysis.",
      scenes: [],
      highlights: [],
      issues: [],
      suggestedHooks: [],
    };
  }

  // Persist the analysis on the media asset.
  await db.mediaAsset.update({
    where: { id: mediaId },
    data: {
      analysis: JSON.stringify(result),
      analysisStatus: "COMPLETE",
    },
  });

  // Record the AI decision.
  await recordDecision(
    ctx,
    "VideoEditor",
    "analyze_media",
    `Analyzed ${media.type.toLowerCase()} "${media.originalName}" — ${result.summary.slice(0, 120)}`,
    { mediaId, mediaType: media.type },
    { analysis: result },
    AI.vlm() ? "zai-vlm" : "zai-video",
    undefined,
    "media",
    mediaId,
  );

  // Surface observations as proactive suggestions.
  const observations: Observation[] = [];
  for (const issue of result.issues.slice(0, 3)) {
    observations.push({
      agentName: "VideoEditor",
      kind: "warning",
      text: `I detected: ${issue}`,
      actionLabel: "Enhance",
      actionType: "enhance_quality",
      actionParams: { mediaId, issue },
    });
  }
  for (const hook of result.suggestedHooks.slice(0, 2)) {
    observations.push({
      agentName: "ScriptWriter",
      kind: "improvement",
      text: `Hook idea: "${hook}"`,
      actionLabel: "Use this hook",
      actionType: "generate_script",
      actionParams: { hook, mediaId },
    });
  }
  if (result.highlights.length > 0) {
    observations.push({
      agentName: "VideoEditor",
      kind: "observation",
      text: `Found ${result.highlights.length} highlight${result.highlights.length > 1 ? "s" : ""} worth featuring: ${result.highlights.slice(0, 2).join("; ")}`,
    });
  }
  if (result.productDetails && result.productDetails.length > 0) {
    observations.push({
      agentName: "FashionExpert",
      kind: "observation",
      text: `Detected product details to preserve: ${result.productDetails.join(", ")}`,
      actionLabel: "Lock Fashion Mode",
      actionType: "enable_fashion_mode",
      actionParams: { mediaId, details: result.productDetails },
    });
  }

  for (const obs of observations) {
    await recordSuggestion(ctx, obs);
  }

  return result;
}

// Resolve a media URL (relative path, absolute file path, http URL, or data URL)
// into a data URL the vision provider can consume.
async function resolveDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  // Relative path served from /public — resolve to filesystem.
  const filePath = url.startsWith("/")
    ? join(process.cwd(), "public", url)
    : isAbsolute(url)
      ? url
      : join(process.cwd(), url);
  if (!existsSync(filePath)) {
    throw new Error(`Media file not found: ${filePath}`);
  }
  const buf = readFileSync(filePath);
  const ext = filePath.split(".").pop()?.toLowerCase() ?? "jpg";
  const mime =
    ext === "png" ? "image/png" :
    ext === "webp" ? "image/webp" :
    ext === "gif" ? "image/gif" :
    ext === "mp4" ? "video/mp4" :
    ext === "webm" ? "video/webm" :
    ext === "mp3" ? "audio/mpeg" :
    ext === "wav" ? "audio/wav" :
    "image/jpeg";
  return `data:${mime};base64,${buf.toString("base64")}`;
}

function parseAnalysis(raw: string): AnalysisResult {
  let s = raw.trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) s = fence[1].trim();
  const first = s.indexOf("{");
  const last = s.lastIndexOf("}");
  if (first !== -1 && last !== -1) s = s.slice(first, last + 1);
  try {
    const p = JSON.parse(s);
    return {
      summary: p.summary ?? "",
      scenes: Array.isArray(p.scenes) ? p.scenes : [],
      highlights: Array.isArray(p.highlights) ? p.highlights : [],
      issues: Array.isArray(p.issues) ? p.issues : [],
      suggestedHooks: Array.isArray(p.suggestedHooks) ? p.suggestedHooks : [],
      productDetails: Array.isArray(p.productDetails) ? p.productDetails : undefined,
    };
  } catch {
    return {
      summary: raw.slice(0, 500),
      scenes: [],
      highlights: [],
      issues: [],
      suggestedHooks: [],
    };
  }
}
