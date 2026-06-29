// =============================================================================
// Provider bootstrap — registers all built-in (z-ai) providers.
// In a plugin-based extension, community providers would register here too.
// =============================================================================

import { registry } from "./registry";
import type { Capability } from "./types";
import { ZaiLLMProvider } from "./zai/llm";
import { ZaiVLMProvider } from "./zai/vlm";
import { ZaiImageGenProvider } from "./zai/image-gen";
import { ZaiASRProvider } from "./zai/asr";
import { ZaiTTSProvider } from "./zai/tts";
import { ZaiVideoProvider } from "./zai/video";
import { ZaiSearchProvider } from "./zai/search";
// Example providers — uncomment the registrations below to enable.
import { OllamaLLMProvider } from "./examples/ollama";
import {
  OpenAILLMProvider,
  OpenAIImageGenProvider,
  OpenAIASRProvider,
  OpenAITTSProvider,
} from "./examples/openai";

let initialized = false;

export function bootstrapProviders(): void {
  if (initialized) return;
  initialized = true;

  // ---- Built-in (z-ai) providers — always active by default ----
  registry.register("llm.chat", new ZaiLLMProvider(), {
    slug: "zai-llm",
    isDefault: true,
    enabled: true,
  });
  registry.register("vlm.understand", new ZaiVLMProvider(), {
    slug: "zai-vlm",
    isDefault: true,
    enabled: true,
  });
  registry.register("image.generate", new ZaiImageGenProvider(), {
    slug: "zai-image-gen",
    isDefault: true,
    enabled: true,
  });
  registry.register("asr.transcribe", new ZaiASRProvider(), {
    slug: "zai-asr",
    isDefault: true,
    enabled: true,
  });
  registry.register("tts.speak", new ZaiTTSProvider(), {
    slug: "zai-tts",
    isDefault: true,
    enabled: true,
  });
  registry.register("video.understand", new ZaiVideoProvider(), {
    slug: "zai-video",
    isDefault: true,
    enabled: true,
  });
  registry.register("web.search", new ZaiSearchProvider(), {
    slug: "zai-search",
    isDefault: true,
    enabled: true,
  });

  // ---- Example: Ollama (local LLM) ----
  // Activate by setting OLLAMA_URL or just running Ollama on localhost:11434.
  // To make it the default LLM, change isDefault to true (and the zai-llm
  // entry above to false), or toggle in the Provider Manager UI at runtime.
  if (process.env.OLLAMA_URL || process.env.ENABLE_OLLAMA === "true") {
    try {
      registry.register("llm.chat", new OllamaLLMProvider({
        baseUrl: process.env.OLLAMA_URL ?? "http://localhost:11434",
        model: process.env.OLLAMA_MODEL ?? "llama3.2",
      }), {
        slug: "ollama",
        isDefault: process.env.OLLAMA_DEFAULT === "true",
        enabled: true,
      });
      console.log("[providers] Ollama LLM registered");
    } catch (e) {
      console.warn("[providers] Failed to register Ollama:", e);
    }
  }

  // ---- Example: OpenAI (cloud — LLM, Image, ASR, TTS) ----
  // Activate by setting OPENAI_API_KEY. To make any capability default, set
  // OPENAI_DEFAULT=true, or toggle in the Provider Manager UI at runtime.
  if (process.env.OPENAI_API_KEY) {
    const cfg = {
      apiKey: process.env.OPENAI_API_KEY,
      baseUrl: process.env.OPENAI_BASE_URL, // optional (Azure / proxies)
    };
    const makeDefault = process.env.OPENAI_DEFAULT === "true";
    try {
      registry.register("llm.chat", new OpenAILLMProvider(cfg, process.env.OPENAI_LLM_MODEL ?? "gpt-4o"), {
        slug: "openai-llm",
        isDefault: makeDefault,
        enabled: true,
      });
      registry.register("image.generate", new OpenAIImageGenProvider(cfg, process.env.OPENAI_IMAGE_MODEL ?? "dall-e-3"), {
        slug: "openai-image",
        isDefault: makeDefault,
        enabled: true,
      });
      registry.register("asr.transcribe", new OpenAIASRProvider(cfg), {
        slug: "openai-asr",
        isDefault: makeDefault,
        enabled: true,
      });
      registry.register("tts.speak", new OpenAITTSProvider(cfg), {
        slug: "openai-tts",
        isDefault: makeDefault,
        enabled: true,
      });
      console.log("[providers] OpenAI providers registered (LLM, Image, ASR, TTS)");
    } catch (e) {
      console.warn("[providers] Failed to register OpenAI:", e);
    }
  }
}

// Manifest describing all built-in providers (mirrors what's registered).
// Used by the Provider Manager UI and the DB sync.
export interface ProviderManifestEntry {
  slug: string;
  name: string;
  category: string;
  capabilities: Capability[];
  description: string;
  offline: boolean;
  free: boolean;
  isBuiltin: boolean;
}

export const builtInProviders: ProviderManifestEntry[] = [
  {
    slug: "zai-llm",
    name: "Z.ai GLM (Built-in)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "Default cloud LLM. Supports reasoning mode. Free to use.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-vlm",
    name: "Z.ai Vision (Built-in)",
    category: "vlm",
    capabilities: ["vlm.understand"],
    description: "Multimodal image understanding.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-image-gen",
    name: "Z.ai Image Generation (Built-in)",
    category: "image-gen",
    capabilities: ["image.generate"],
    description: "AI image generation for thumbnails, backgrounds, assets.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-asr",
    name: "Z.ai Speech Recognition (Built-in)",
    category: "asr",
    capabilities: ["asr.transcribe"],
    description: "Transcribes audio for caption/subtitle generation.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-tts",
    name: "Z.ai Text-to-Speech (Built-in)",
    category: "tts",
    capabilities: ["tts.speak"],
    description: "Natural voice synthesis for voiceovers.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-video",
    name: "Z.ai Video Understanding (Built-in)",
    category: "video",
    capabilities: ["video.understand"],
    description: "Analyzes video content — scenes, actions, highlights.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
  {
    slug: "zai-search",
    name: "Z.ai Web Search (Built-in)",
    category: "search",
    capabilities: ["web.search"],
    description: "Real-time web search for trends and research.",
    offline: false,
    free: true,
    isBuiltin: true,
  },
];

// A catalog of "installable" community providers (templates). These appear in
// the Provider Manager as installable plugins. Selecting one would, in a full
// desktop deployment, download + register the actual implementation. In the
// web preview they demonstrate the model-agnostic architecture.
export interface InstallableProvider {
  slug: string;
  name: string;
  category: string;
  capabilities: Capability[];
  description: string;
  offline: boolean;
  free: boolean;
  author: string;
  homepage: string;
}

export const installableProviders: InstallableProvider[] = [
  {
    slug: "ollama",
    name: "Ollama (Local LLM)",
    category: "llm",
    capabilities: ["llm.chat"],
    description:
      "Run Llama, Qwen, Mistral and other open models locally. Offline, free, private.",
    offline: true,
    free: true,
    author: "Ollama",
    homepage: "https://ollama.com",
  },
  {
    slug: "llama-cpp",
    name: "llama.cpp (Local LLM)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "C++ inference for GGUF models. Maximal hardware compatibility.",
    offline: true,
    free: true,
    author: "ggml-org",
    homepage: "https://github.com/ggml-org/llama.cpp",
  },
  {
    slug: "lm-studio",
    name: "LM Studio (Local LLM)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "Discover, download, and run local LLMs through an OpenAI-compatible server.",
    offline: true,
    free: true,
    author: "LM Studio",
    homepage: "https://lmstudio.ai",
  },
  {
    slug: "openai",
    name: "OpenAI (Cloud)",
    category: "llm",
    capabilities: ["llm.chat", "image.generate", "asr.transcribe", "tts.speak"],
    description: "GPT-4o, DALL·E, Whisper, TTS. BYO API key.",
    offline: false,
    free: false,
    author: "OpenAI",
    homepage: "https://openai.com",
  },
  {
    slug: "gemini",
    name: "Google Gemini (Cloud)",
    category: "llm",
    capabilities: ["llm.chat", "vlm.understand", "video.understand"],
    description: "Gemini multimodal models. BYO API key.",
    offline: false,
    free: false,
    author: "Google",
    homepage: "https://gemini.google.com",
  },
  {
    slug: "claude",
    name: "Anthropic Claude (Cloud)",
    category: "llm",
    capabilities: ["llm.chat", "vlm.understand"],
    description: "Claude reasoning models. BYO API key.",
    offline: false,
    free: false,
    author: "Anthropic",
    homepage: "https://anthropic.com",
  },
  {
    slug: "deepseek",
    name: "DeepSeek (Cloud)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "DeepSeek reasoning models. BYO API key.",
    offline: false,
    free: false,
    author: "DeepSeek",
    homepage: "https://deepseek.com",
  },
  {
    slug: "grok",
    name: "xAI Grok (Cloud)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "Grok models with real-time context. BYO API key.",
    offline: false,
    free: false,
    author: "xAI",
    homepage: "https://x.ai",
  },
  {
    slug: "mistral",
    name: "Mistral (Cloud)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "Mistral & Mixtral models. BYO API key.",
    offline: false,
    free: false,
    author: "Mistral AI",
    homepage: "https://mistral.ai",
  },
  {
    slug: "openrouter",
    name: "OpenRouter (Cloud gateway)",
    category: "llm",
    capabilities: ["llm.chat"],
    description: "Access 200+ models through one API. BYO API key.",
    offline: false,
    free: false,
    author: "OpenRouter",
    homepage: "https://openrouter.ai",
  },
  {
    slug: "comfyui",
    name: "ComfyUI (Local Image Gen)",
    category: "image-gen",
    capabilities: ["image.generate"],
    description:
      "Local Stable Diffusion / FLUX pipelines via ComfyUI. Offline, free, customizable.",
    offline: true,
    free: true,
    author: "comfyanonymous",
    homepage: "https://github.com/comfyanonymous/ComfyUI",
  },
  {
    slug: "faster-whisper",
    name: "Faster-Whisper (Local ASR)",
    category: "asr",
    capabilities: ["asr.transcribe"],
    description:
      "Fast, accurate local speech-to-text with word timestamps. Offline, free.",
    offline: true,
    free: true,
    author: "SYSTRAN",
    homepage: "https://github.com/SYSTRAN/faster-whisper",
  },
  {
    slug: "piper-tts",
    name: "Piper TTS (Local)",
    category: "tts",
    capabilities: ["tts.speak"],
    description: "Ultra-fast local neural TTS. Offline, free.",
    offline: true,
    free: true,
    author: "rhasspy",
    homepage: "https://github.com/rhasspy/piper",
  },
  {
    slug: "xtts",
    name: "XTTS v2 (Local voice cloning)",
    category: "tts",
    capabilities: ["tts.speak"],
    description: "Voice cloning TTS in 17 languages. Offline, free.",
    offline: true,
    free: true,
    author: "Coqui",
    homepage: "https://github.com/coqui-ai/TTS",
  },
  {
    slug: "sam2",
    name: "SAM2 (Local segmentation)",
    category: "vlm",
    capabilities: ["vlm.understand"],
    description:
      "Segment Anything 2 — precise subject isolation for background replacement. Offline.",
    offline: true,
    free: true,
    author: "Meta AI",
    homepage: "https://github.com/facebookresearch/sam2",
  },
];
