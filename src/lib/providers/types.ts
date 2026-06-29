// =============================================================================
// SocialVibe AI Studio — Standardized Provider Interfaces
// =============================================================================
//
// This file is the heart of the model-agnostic architecture. Every AI
// capability in the application is defined here as a stable interface.
// Business logic, agents, and the UI depend ONLY on these interfaces —
// never on a concrete SDK (z-ai, OpenAI, Ollama, etc.).
//
// Replacing one model with another = registering a different provider that
// implements the same interface. Zero changes to business logic or UI.
// New AI providers are installable as plugins that implement these interfaces.
//
// =============================================================================

// ---------------------------------------------------------------------------
// Shared types
// ---------------------------------------------------------------------------

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatOptions {
  temperature?: number;
  maxTokens?: number;
  /** When true, the model reasons step-by-step (chain of thought). */
  thinking?: boolean;
}

export interface GeneratedImage {
  url: string; // data URL or hosted URL
  width: number;
  height: number;
  revisedPrompt?: string;
}

export interface GeneratedAudio {
  url: string; // data URL or hosted URL
  durationSec?: number;
  mimeType: string;
  voice?: string;
}

// ---------------------------------------------------------------------------
// LLM Provider — text generation & conversation
// ---------------------------------------------------------------------------

export interface LLMProvider extends ProviderCapabilities {
  readonly capability: "llm.chat";
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<LLMResponse>;
  /** Streaming chat — yields incremental text chunks. */
  chatStream?(messages: ChatMessage[], options?: ChatOptions): AsyncIterable<string>;
}

export interface LLMResponse {
  content: string;
  role: "assistant";
  model?: string;
  usage?: { promptTokens?: number; completionTokens?: number };
}

// ---------------------------------------------------------------------------
// Vision Language Model — image understanding
// ---------------------------------------------------------------------------

export interface VLMProvider extends ProviderCapabilities {
  readonly capability: "vlm.understand";
  /** Analyze one or more images with a text prompt. */
  understand(
    images: string[], // URLs or data URLs
    prompt: string,
    options?: { thinking?: boolean; detail?: "low" | "high" },
  ): Promise<VLMResponse>;
}

export interface VLMResponse {
  content: string;
  model?: string;
}

// ---------------------------------------------------------------------------
// Image Generation Provider
// ---------------------------------------------------------------------------

export interface ImageGenProvider extends ProviderCapabilities {
  readonly capability: "image.generate";
  generate(
    prompt: string,
    options?: ImageGenOptions,
  ): Promise<GeneratedImage>;
}

export interface ImageGenOptions {
  width?: number;
  height?: number;
  n?: number;
  style?: string;
  /** Optional reference image URL for img2img / brand conditioning. */
  referenceImage?: string;
}

// ---------------------------------------------------------------------------
// Speech-to-Text Provider (ASR)
// ---------------------------------------------------------------------------

export interface ASRProvider extends ProviderCapabilities {
  readonly capability: "asr.transcribe";
  transcribe(
    audioUrl: string,
    options?: { language?: string; wordTimestamps?: boolean },
  ): Promise<ASRResponse>;
}

export interface ASRResponse {
  text: string;
  language?: string;
  durationSec?: number;
  words?: { word: string; startMs: number; endMs: number; confidence?: number }[];
  segments?: { text: string; startMs: number; endMs: number }[];
}

// ---------------------------------------------------------------------------
// Text-to-Speech Provider (TTS)
// ---------------------------------------------------------------------------

export interface TTSProvider extends ProviderCapabilities {
  readonly capability: "tts.speak";
  speak(
    text: string,
    options?: TTSOptions,
  ): Promise<GeneratedAudio>;
  /** List available voices (provider-specific). */
  voices?(): Promise<{ id: string; name: string; language?: string }[]>;
}

export interface TTSOptions {
  voice?: string;
  speed?: number;
  format?: "mp3" | "wav" | "ogg";
}

// ---------------------------------------------------------------------------
// Video Understanding Provider
// ---------------------------------------------------------------------------

export interface VideoUnderstandingProvider extends ProviderCapabilities {
  readonly capability: "video.understand";
  understand(
    videoUrl: string,
    prompt: string,
    options?: { thinking?: boolean },
  ): Promise<VLMResponse>;
}

// ---------------------------------------------------------------------------
// Web Search Provider
// ---------------------------------------------------------------------------

export interface WebSearchProvider extends ProviderCapabilities {
  readonly capability: "web.search";
  search(
    query: string,
    options?: { maxResults?: number },
  ): Promise<SearchResult[]>;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  publishedAt?: string;
}

// ---------------------------------------------------------------------------
// Provider capability metadata (shared by all interfaces)
// ---------------------------------------------------------------------------

export interface ProviderCapabilities {
  /** The canonical capability slug this provider offers. */
  readonly capability: string;
  /** Human-readable provider name. */
  readonly displayName: string;
  /** Short description shown in the plugin manager. */
  readonly description: string;
  /** Whether the provider runs locally (offline) or requires network. */
  readonly offline: boolean;
  /** Whether this provider is free to use. */
  readonly free: boolean;
}

// ---------------------------------------------------------------------------
// Capability slugs — the canonical list of AI capabilities.
// Providers register against these; the registry resolves the active one.
// ---------------------------------------------------------------------------

export const CAPABILITIES = [
  "llm.chat",
  "vlm.understand",
  "image.generate",
  "asr.transcribe",
  "tts.speak",
  "video.understand",
  "web.search",
] as const;

export type Capability = (typeof CAPABILITIES)[number];

export type AnyProvider =
  | LLMProvider
  | VLMProvider
  | ImageGenProvider
  | ASRProvider
  | TTSProvider
  | VideoUnderstandingProvider
  | WebSearchProvider;

export const capabilityLabels: Record<Capability, string> = {
  "llm.chat": "Text Generation (LLM)",
  "vlm.understand": "Image Understanding (VLM)",
  "image.generate": "Image Generation",
  "asr.transcribe": "Speech to Text",
  "tts.speak": "Text to Speech",
  "video.understand": "Video Understanding",
  "web.search": "Web Search",
};

export const capabilityIcons: Record<Capability, string> = {
  "llm.chat": "MessageSquare",
  "vlm.understand": "Eye",
  "image.generate": "ImagePlus",
  "asr.transcribe": "AudioLines",
  "tts.speak": "Volume2",
  "video.understand": "Video",
  "web.search": "Globe",
};
