// z-ai backed Vision Language Model provider.
import ZAI from "z-ai-web-dev-sdk";
import type { VLMProvider, VLMResponse } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiVLMProvider implements VLMProvider {
  readonly capability = "vlm.understand" as const;
  readonly displayName = "Z.ai Vision (Built-in)";
  readonly description =
    "Multimodal image understanding. Analyzes images with natural-language prompts.";
  readonly offline = false;
  readonly free = true;

  async understand(
    images: string[],
    prompt: string,
    options?: { thinking?: boolean; detail?: "low" | "high" },
  ): Promise<VLMResponse> {
    const zai = await getClient();
    const content = [
      { type: "text" as const, text: prompt },
      ...images.map((url) => ({ type: "image_url" as const, image_url: { url } })),
    ];
    const res = await zai.chat.completions.createVision({
      model: "glm-4.5v",
      messages: [{ role: "user", content }],
      thinking: { type: options?.thinking ? "enabled" : "disabled" },
    });
    return {
      content: res?.choices?.[0]?.message?.content ?? "",
      model: "glm-4.5v",
    };
  }
}
