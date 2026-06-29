// z-ai backed Text-to-Speech provider.
import ZAI from "z-ai-web-dev-sdk";
import type { TTSProvider, TTSOptions, GeneratedAudio } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiTTSProvider implements TTSProvider {
  readonly capability = "tts.speak" as const;
  readonly displayName = "Z.ai Text-to-Speech (Built-in)";
  readonly description =
    "Natural-sounding voice synthesis for voiceovers and narration.";
  readonly offline = false;
  readonly free = true;

  async speak(text: string, options?: TTSOptions): Promise<GeneratedAudio> {
    const zai = await getClient();
    const res = await zai.audio.tts.create({
      input: text,
      ...(options?.voice ? { voice: options.voice } : {}),
      speed: options?.speed ?? 1,
    });
    // The SDK returns a fetch Response. Extract the audio bytes.
    let audioBase64 = "";
    const anyRes = res as unknown;
    if (anyRes instanceof Response) {
      const buf = Buffer.from(await anyRes.arrayBuffer());
      audioBase64 = buf.toString("base64");
    } else if (Buffer.isBuffer(anyRes)) {
      audioBase64 = anyRes.toString("base64");
    } else {
      const r = anyRes as Record<string, unknown>;
      audioBase64 =
        (typeof r.content === "string" && r.content) ||
        (typeof r.audio === "string" && r.audio) ||
        (typeof r.data === "string" && r.data) ||
        (typeof r.base64 === "string" && r.base64) ||
        (typeof anyRes === "string" ? anyRes : "");
    }
    const fmt = options?.format ?? "wav";
    const url = audioBase64.startsWith("data:")
      ? audioBase64
      : `data:audio/${fmt};base64,${audioBase64}`;
    return {
      url,
      mimeType: `audio/${fmt}`,
      voice: options?.voice,
    };
  }
}
