// z-ai backed video understanding provider (uses the vision endpoint with video_url).
import ZAI from "z-ai-web-dev-sdk";
import type { VideoUnderstandingProvider, VLMResponse } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiVideoProvider implements VideoUnderstandingProvider {
  readonly capability = "video.understand" as const;
  readonly displayName = "Z.ai Video Understanding (Built-in)";
  readonly description =
    "Analyzes video content — scenes, actions, highlights — with natural language.";
  readonly offline = false;
  readonly free = true;

  async understand(
    videoUrl: string,
    prompt: string,
    options?: { thinking?: boolean },
  ): Promise<VLMResponse> {
    const zai = await getClient();
    const res = await zai.chat.completions.createVision({
      model: "glm-4.5v",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "video_url", video_url: { url: videoUrl } },
          ],
        },
      ],
      thinking: { type: options?.thinking ? "enabled" : "disabled" },
    });
    return {
      content: res?.choices?.[0]?.message?.content ?? "",
      model: "glm-4.5v",
    };
  }
}
