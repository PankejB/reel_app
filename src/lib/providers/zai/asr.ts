// z-ai backed Speech-to-Text (ASR) provider.
import ZAI from "z-ai-web-dev-sdk";
import type { ASRProvider, ASRResponse } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiASRProvider implements ASRProvider {
  readonly capability = "asr.transcribe" as const;
  readonly displayName = "Z.ai Speech Recognition (Built-in)";
  readonly description =
    "Transcribes audio into text. Used for caption and subtitle generation.";
  readonly offline = false;
  readonly free = true;

  async transcribe(
    audioUrl: string,
    options?: { language?: string; wordTimestamps?: boolean },
  ): Promise<ASRResponse> {
    const zai = await getClient();
    // The API accepts a base64-encoded audio file.
    const base64 = await urlToBase64(audioUrl);
    const res = await zai.audio.asr.create({
      file_base64: base64,
    });
    const text =
      (res as { text?: string })?.text ??
      (res as { content?: string })?.content ??
      (typeof res === "string" ? res : "");
    return {
      text,
      language: options?.language,
    };
  }
}

async function urlToBase64(url: string): Promise<string> {
  if (url.startsWith("data:")) {
    return url.split(",")[1] ?? "";
  }
  const res = await fetch(url);
  const buf = Buffer.from(await res.arrayBuffer());
  return buf.toString("base64");
}
