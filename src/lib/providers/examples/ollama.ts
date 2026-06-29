// =============================================================================
// Example Provider: Ollama (Local LLM)
// =============================================================================
//
// This is a REAL, working implementation of the LLMProvider interface for
// Ollama — the local LLM runtime (https://ollama.com).
//
// To enable:
//   1. Install Ollama: https://ollama.com/download
//   2. Pull a model:  `ollama pull llama3.2`
//   3. Start Ollama:   `ollama serve` (or it auto-starts)
//   4. Set env var:    OLLAMA_URL=http://localhost:11434  (optional, this is default)
//   5. Uncomment the registration in src/lib/providers/index.ts
//
// Once registered, every agent and API route that uses llm.chat can use
// Ollama — zero changes to business logic or UI. Toggle it as default in
// the Provider Manager.
// =============================================================================

import type { LLMProvider, LLMResponse, ChatMessage, ChatOptions } from "../types";

export interface OllamaConfig {
  baseUrl?: string;
  model?: string;
}

export class OllamaLLMProvider implements LLMProvider {
  readonly capability = "llm.chat" as const;
  readonly displayName = "Ollama (Local LLM)";
  readonly description =
    "Run Llama, Qwen, Mistral, and other open models locally. Offline, free, private.";
  readonly offline = true;
  readonly free = true;

  private baseUrl: string;
  private model: string;

  constructor(config: OllamaConfig = {}) {
    this.baseUrl = (config.baseUrl ?? "http://localhost:11434").replace(/\/$/, "");
    this.model = config.model ?? "llama3.2";
  }

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<LLMResponse> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        messages,
        stream: false,
        options: {
          temperature: options?.temperature,
          num_predict: options?.maxTokens,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(
        `Ollama request failed: ${res.status} ${res.statusText}. ` +
          `Ensure Ollama is running (${this.baseUrl}) and model "${this.model}" is pulled.`,
      );
    }

    const data = (await res.json()) as {
      message?: { content?: string };
      model?: string;
      prompt_eval_count?: number;
      eval_count?: number;
    };

    return {
      content: data.message?.content ?? "",
      role: "assistant",
      model: data.model ?? this.model,
      usage: {
        promptTokens: data.prompt_eval_count,
        completionTokens: data.eval_count,
      },
    };
  }

  /** List available local models (calls Ollama's /api/tags endpoint). */
  async listModels(): Promise<string[]> {
    const res = await fetch(`${this.baseUrl}/api/tags`);
    if (!res.ok) return [];
    const data = (await res.json()) as { models?: { name: string }[] };
    return (data.models ?? []).map((m) => m.name);
  }
}
