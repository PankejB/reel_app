// =============================================================================
// Example Provider: OpenAI (Cloud — LLM, Image, ASR, TTS)
// =============================================================================
//
// REAL, working implementations of FOUR provider interfaces for OpenAI:
//   - LLMProvider        (GPT-4o, GPT-4, GPT-3.5-turbo)
//   - ImageGenProvider   (DALL·E 3, DALL·E 2)
//   - ASRProvider        (Whisper)
//   - TTSProvider        (TTS-1, TTS-1-HD)
//
// To enable:
//   1. Get an API key: https://platform.openai.com/api-keys
//   2. Set env var:    OPENAI_API_KEY=sk-...
//   3. Uncomment the registrations in src/lib/providers/index.ts
//
// Once registered, every agent and API route can use OpenAI for any of these
// capabilities — zero changes to business logic or UI. Toggle defaults in the
// Provider Manager.
// =============================================================================

import type {
  LLMProvider,
  LLMResponse,
  ChatMessage,
  ChatOptions,
  ImageGenProvider,
  ImageGenOptions,
  GeneratedImage,
  ASRProvider,
  ASRResponse,
  TTSProvider,
  TTSOptions,
  GeneratedAudio,
} from "../types";

export interface OpenAIConfig {
  apiKey: string;
  /** Optional base URL override (for Azure OpenAI or proxies). */
  baseUrl?: string;
}

function baseUrl(cfg: OpenAIConfig): string {
  return (cfg.baseUrl ?? "https://api.openai.com/v1").replace(/\/$/, "");
}

// ---------------------------------------------------------------------------
// OpenAI LLM
// ---------------------------------------------------------------------------

export class OpenAILLMProvider implements LLMProvider {
  readonly capability = "llm.chat" as const;
  readonly displayName = "OpenAI (Cloud LLM)";
  readonly description = "GPT-4o, GPT-4, GPT-3.5-turbo. BYO API key.";
  readonly offline = false;
  readonly free = false;

  private config: OpenAIConfig;
  private model: string;

  constructor(config: OpenAIConfig, model = "gpt-4o") {
    this.config = config;
    this.model = model;
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<LLMResponse> {
    const res = await fetch(`${baseUrl(this.config)}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: options?.temperature,
        max_tokens: options?.maxTokens,
        stream: false,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI LLM request failed: ${res.status} ${errText}`);
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
      model?: string;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    return {
      content: data.choices?.[0]?.message?.content ?? "",
      role: "assistant",
      model: data.model ?? this.model,
      usage: data.usage
        ? {
            promptTokens: data.usage.prompt_tokens,
            completionTokens: data.usage.completion_tokens,
          }
        : undefined,
    };
  }
}

// ---------------------------------------------------------------------------
// OpenAI Image Generation (DALL·E)
// ---------------------------------------------------------------------------

export class OpenAIImageGenProvider implements ImageGenProvider {
  readonly capability = "image.generate" as const;
  readonly displayName = "OpenAI DALL·E (Cloud)";
  readonly description = "DALL·E 3 / DALL·E 2 image generation. BYO API key.";
  readonly offline = false;
  readonly free = false;

  private config: OpenAIConfig;
  private model: string;

  constructor(config: OpenAIConfig, model = "dall-e-3") {
    this.config = config;
    this.model = model;
  }

  async generate(prompt: string, options?: ImageGenOptions): Promise<GeneratedImage> {
    // Map dimensions to OpenAI's supported sizes.
    const size = pickOpenAISize(options?.width, options?.height);

    const res = await fetch(`${baseUrl(this.config)}/images/generations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        prompt,
        n: 1,
        size,
        response_format: "b64_json",
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI image generation failed: ${res.status} ${errText}`);
    }

    const data = (await res.json()) as {
      data?: { b64_json?: string; revised_prompt?: string }[];
    };

    const b64 = data.data?.[0]?.b64_json;
    if (!b64) throw new Error("OpenAI returned no image data.");

    const [w, h] = size.split("x").map(Number);
    return {
      url: `data:image/png;base64,${b64}`,
      width: w,
      height: h,
      revisedPrompt: data.data?.[0]?.revised_prompt,
    };
  }
}

function pickOpenAISize(
  width?: number,
  height?: number,
): "1024x1024" | "1792x1024" | "1024x1792" {
  const w = width ?? 1024;
  const h = height ?? 1024;
  if (h > w * 1.3) return "1024x1792"; // portrait
  if (w > h * 1.3) return "1792x1024"; // landscape
  return "1024x1024"; // square
}

// ---------------------------------------------------------------------------
// OpenAI ASR (Whisper)
// ---------------------------------------------------------------------------

export class OpenAIASRProvider implements ASRProvider {
  readonly capability = "asr.transcribe" as const;
  readonly displayName = "OpenAI Whisper (Cloud ASR)";
  readonly description = "Speech-to-text via Whisper. BYO API key.";
  readonly offline = false;
  readonly free = false;

  private config: OpenAIConfig;

  constructor(config: OpenAIConfig) {
    this.config = config;
  }

  async transcribe(
    audioUrl: string,
    options?: { language?: string; wordTimestamps?: boolean },
  ): Promise<ASRResponse> {
    // Fetch the audio and build a File/Blob for multipart upload.
    const audioBlob = await urlToBlob(audioUrl);
    const form = new FormData();
    form.append("file", audioBlob, "audio.mp3");
    form.append("model", "whisper-1");
    if (options?.language) form.append("language", options.language);
    if (options?.wordTimestamps) {
      form.append("response_format", "verbose_json");
      form.append("timestamp_granularities[]", "word");
    }

    const res = await fetch(`${baseUrl(this.config)}/audio/transcriptions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${this.config.apiKey}` },
      body: form,
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI Whisper request failed: ${res.status} ${errText}`);
    }

    const data = (await res.json()) as {
      text?: string;
      language?: string;
      duration?: number;
      words?: { word: string; start: number; end: number }[];
      segments?: { text: string; start: number; end: number }[];
    };

    return {
      text: data.text ?? "",
      language: data.language,
      durationSec: data.duration,
      words: data.words?.map((w) => ({
        word: w.word,
        startMs: Math.round(w.start * 1000),
        endMs: Math.round(w.end * 1000),
      })),
      segments: data.segments?.map((s) => ({
        text: s.text,
        startMs: Math.round(s.start * 1000),
        endMs: Math.round(s.end * 1000),
      })),
    };
  }
}

async function urlToBlob(url: string): Promise<Blob> {
  if (url.startsWith("data:")) {
    const res = await fetch(url);
    return res.blob();
  }
  const res = await fetch(url);
  return res.blob();
}

// ---------------------------------------------------------------------------
// OpenAI TTS
// ---------------------------------------------------------------------------

export class OpenAITTSProvider implements TTSProvider {
  readonly capability = "tts.speak" as const;
  readonly displayName = "OpenAI TTS (Cloud)";
  readonly description = "Natural text-to-speech (TTS-1, TTS-1-HD). BYO API key.";
  readonly offline = false;
  readonly free = false;

  private config: OpenAIConfig;
  private model: string;
  private defaultVoice: string;

  constructor(config: OpenAIConfig, model = "tts-1", defaultVoice = "alloy") {
    this.config = config;
    this.model = model;
    this.defaultVoice = defaultVoice;
  }

  async speak(text: string, options?: TTSOptions): Promise<GeneratedAudio> {
    const format = options?.format ?? "mp3";
    const res = await fetch(`${baseUrl(this.config)}/audio/speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        input: text,
        voice: options?.voice ?? this.defaultVoice,
        speed: options?.speed ?? 1,
        response_format: format,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`OpenAI TTS request failed: ${res.status} ${errText}`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    const b64 = buf.toString("base64");
    return {
      url: `data:audio/${format};base64,${b64}`,
      mimeType: `audio/${format}`,
      voice: options?.voice ?? this.defaultVoice,
    };
  }

  async voices(): Promise<{ id: string; name: string }[]> {
    return [
      { id: "alloy", name: "Alloy" },
      { id: "echo", name: "Echo" },
      { id: "fable", name: "Fable" },
      { id: "onyx", name: "Onyx" },
      { id: "nova", name: "Nova" },
      { id: "shimmer", name: "Shimmer" },
    ];
  }
}
