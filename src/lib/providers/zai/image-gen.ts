// z-ai backed image generation provider.
import ZAI from "z-ai-web-dev-sdk";
import type { ImageGenProvider, ImageGenOptions, GeneratedImage } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

// Map arbitrary dimensions to the sizes the API accepts.
function pickSize(width = 1024, height = 1024): {
  size: "1024x1024" | "768x1344" | "864x1152" | "1344x768" | "1152x864" | "1440x720" | "720x1440";
  w: number;
  h: number;
} {
  const ratio = width / height;
  const options = [
    { size: "1024x1024", w: 1024, h: 1024, r: 1 },
    { size: "768x1344", w: 768, h: 1344, r: 768 / 1344 },
    { size: "864x1152", w: 864, h: 1152, r: 864 / 1152 },
    { size: "1344x768", w: 1344, h: 768, r: 1344 / 768 },
    { size: "1152x864", w: 1152, h: 864, r: 1152 / 864 },
    { size: "1440x720", w: 1440, h: 720, r: 1440 / 720 },
    { size: "720x1440", w: 720, h: 1440, r: 720 / 1440 },
  ] as const;
  let best = options[0];
  let bestDiff = Infinity;
  for (const o of options) {
    const diff = Math.abs(o.r - ratio);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = o;
    }
  }
  return best;
}

export class ZaiImageGenProvider implements ImageGenProvider {
  readonly capability = "image.generate" as const;
  readonly displayName = "Z.ai Image Generation (Built-in)";
  readonly description =
    "AI image generation for thumbnails, backgrounds, and creative assets.";
  readonly offline = false;
  readonly free = true;

  async generate(
    prompt: string,
    options?: ImageGenOptions,
  ): Promise<GeneratedImage> {
    const zai = await getClient();
    const { size, w, h } = pickSize(options?.width, options?.height);
    const res = await zai.images.generations.create({
      prompt: options?.style ? `${prompt}. Style: ${options.style}` : prompt,
      size,
    });
    const base64 = res?.data?.[0]?.base64;
    if (!base64) throw new Error("Image generation returned no data.");
    return {
      url: `data:image/png;base64,${base64}`,
      width: w,
      height: h,
      revisedPrompt: prompt,
    };
  }
}
