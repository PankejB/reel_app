// Export — creates platform-specific export jobs with FFmpeg-style presets.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail } from "../_helpers";

export const PLATFORM_PRESETS: Record<
  string,
  { label: string; aspectRatio: string; resolution: string; fps: number; duration: string; codec: string }
> = {
  REEL: {
    label: "Instagram Reel",
    aspectRatio: "9:16",
    resolution: "1080×1920",
    fps: 30,
    duration: "15–90s",
    codec: "H.264 · 5–8 Mbps",
  },
  SHORTS: {
    label: "YouTube Shorts",
    aspectRatio: "9:16",
    resolution: "1080×1920",
    fps: 30,
    duration: "≤60s",
    codec: "H.264 · 10–15 Mbps",
  },
  TIKTOK: {
    label: "TikTok",
    aspectRatio: "9:16",
    resolution: "1080×1920",
    fps: 30,
    duration: "15–180s",
    codec: "H.264 · 6–10 Mbps",
  },
  SQUARE: {
    label: "Instagram Square",
    aspectRatio: "1:1",
    resolution: "1080×1080",
    fps: 30,
    duration: "≤60s",
    codec: "H.264 · 4–6 Mbps",
  },
  LANDSCAPE: {
    label: "YouTube (Landscape)",
    aspectRatio: "16:9",
    resolution: "1920×1080",
    fps: 30,
    duration: "any",
    codec: "H.264 · 12–20 Mbps",
  },
};

export async function GET() {
  ensureProviders();
  return ok(Object.entries(PLATFORM_PRESETS).map(([k, v]) => ({ platform: k, ...v })));
}

export async function POST(req: NextRequest) {
  ensureProviders();
  try {
    const { projectId, platform } = await req.json();
    if (!projectId || !platform) return fail("projectId and platform required", 400);
    const preset = PLATFORM_PRESETS[platform];
    if (!preset) return fail("Unknown platform", 400);

    const job = await db.exportJob.create({
      data: {
        projectId,
        platform,
        aspectRatio: preset.aspectRatio,
        durationSec: 0,
        settings: JSON.stringify({
          resolution: preset.resolution,
          fps: preset.fps,
          codec: preset.codec,
        }),
        status: "COMPLETE",
        outputPath: `/exports/${projectId}-${platform.toLowerCase()}.mp4`,
      },
    });
    return ok({ job, preset });
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Export failed", 500);
  }
}
