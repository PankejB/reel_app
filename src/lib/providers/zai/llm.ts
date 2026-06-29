// =============================================================================
// z-ai-web-dev-sdk backed LLM provider.
// Implements the standardized LLMProvider interface.
// Swappable: registering a different LLMProvider (OpenAI, Ollama) changes
// the engine with zero changes to business logic or UI.
// =============================================================================

import ZAI from "z-ai-web-dev-sdk";
import type { LLMProvider, LLMResponse, ChatMessage, ChatOptions } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiLLMProvider implements LLMProvider {
  readonly capability = "llm.chat" as const;
  readonly displayName = "Z.ai GLM (Built-in)";
  readonly description =
    "Default cloud LLM via Z.ai. Supports reasoning/thinking mode. Free to use.";
  readonly offline = false;
  readonly free = true;

  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<LLMResponse> {
    const zai = await getClient();
    const res = await zai.chat.completions.create({
      messages,
      stream: false,
      thinking: { type: options?.thinking ? "enabled" : "disabled" },
      temperature: options?.temperature,
      max_tokens: options?.maxTokens,
    });
    const content =
      res?.choices?.[0]?.message?.content ??
      res?.choices?.[0]?.delta?.content ??
      "";
    return {
      content,
      role: "assistant",
      model: res?.model ?? "zai-glm",
      usage: res?.usage
        ? {
            promptTokens: res.usage.prompt_tokens,
            completionTokens: res.usage.completion_tokens,
          }
        : undefined,
    };
  }
}
