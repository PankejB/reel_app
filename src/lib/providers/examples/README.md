# Example AI Providers

This folder contains **real, working implementations** of the standardized provider interfaces for popular AI services. They demonstrate the model-agnostic architecture: every provider plugs in behind the same interface, with zero changes to business logic or UI.

## Available examples

| File | Provider | Capabilities | Requirements |
|---|---|---|---|
| [`ollama.ts`](./ollama.ts) | Ollama (local) | `llm.chat` | [Ollama](https://ollama.com) installed + a model pulled |
| [`openai.ts`](./openai.ts) | OpenAI (cloud) | `llm.chat`, `image.generate`, `asr.transcribe`, `tts.speak` | OpenAI API key |

## How to enable

These providers are **already wired** into `src/lib/providers/index.ts` — they activate automatically when the right environment variables are set. No code changes needed.

### Enable Ollama (local LLM)

1. **Install Ollama** from https://ollama.com/download
2. **Pull a model:**
   ```bash
   ollama pull llama3.2
   ```
3. **Start Ollama** (it usually auto-starts, or run `ollama serve`)
4. **Set environment variables** in `.env.local`:
   ```bash
   # .env.local
   ENABLE_OLLAMA=true
   OLLAMA_URL=http://localhost:11434
   OLLAMA_MODEL=llama3.2
   # Optional: make Ollama the default LLM (instead of Z.ai)
   OLLAMA_DEFAULT=true
   ```
5. Restart the dev server (`bun run dev`)

Now the Creative Director, Script Writer, and all other agents that use `llm.chat` will route to your local Ollama instance — fully offline, free, and private.

### Enable OpenAI (cloud)

1. **Get an API key** from https://platform.openai.com/api-keys
2. **Set environment variables** in `.env.local`:
   ```bash
   # .env.local
   OPENAI_API_KEY=sk-your-key-here
   # Optional: customize models
   OPENAI_LLM_MODEL=gpt-4o
   OPENAI_IMAGE_MODEL=dall-e-3
   # Optional: make OpenAI the default for all 4 capabilities
   OPENAI_DEFAULT=true
   # Optional: use Azure OpenAI or a proxy
   OPENAI_BASE_URL=https://your-azure-endpoint.openai.azure.com/v1
   ```
3. Restart the dev server (`bun run dev`)

This registers **four** OpenAI providers (LLM, DALL·E image gen, Whisper ASR, TTS) — each can be independently toggled as default in the Provider Manager UI.

## How it works

```
You set OPENAI_API_KEY=sk-...
        ↓
bootstrapProviders() sees the env var
        ↓
Registers OpenAILLMProvider, OpenAIImageGenProvider, etc.
        ↓
Registry now has TWO providers for llm.chat: zai-llm AND openai-llm
        ↓
If OPENAI_DEFAULT=true, OpenAI becomes the active llm.chat provider
        ↓
Every agent calling AI.llm() now uses OpenAI — no code changes anywhere
```

## Runtime switching

You don't need to restart to switch providers — the **Provider Manager** UI (sidebar → AI Providers) lets you toggle which provider is default for each capability at runtime. The registry's `setDefault(capability, slug)` method handles it instantly.

## Writing your own provider

Copy the pattern from these examples:

1. **Implement the interface** from `src/lib/providers/types.ts` (e.g. `LLMProvider`)
2. **Register it** in `bootstrapProviders()` inside `src/lib/providers/index.ts`
3. **Done** — every agent and API route can now use your provider

```typescript
import type { LLMProvider, LLMResponse, ChatMessage } from "../types";

export class MyCustomProvider implements LLMProvider {
  readonly capability = "llm.chat" as const;
  readonly displayName = "My Custom LLM";
  readonly description = "Does something amazing.";
  readonly offline = false;
  readonly free = true;

  async chat(messages: ChatMessage[]): Promise<LLMResponse> {
    // call your model / API
    return { content: "...", role: "assistant" };
  }
}
```

Then in `index.ts`:
```typescript
registry.register("llm.chat", new MyCustomProvider(), {
  slug: "my-custom",
  isDefault: false,
  enabled: true,
});
```

That's the entire workflow. The interfaces are the contract — anything that fulfills them plugs in seamlessly.

## Environment variable reference

| Variable | Provider | Purpose |
|---|---|---|
| `ENABLE_OLLAMA` | Ollama | Set to `true` to activate even without `OLLAMA_URL` |
| `OLLAMA_URL` | Ollama | Ollama server URL (default: `http://localhost:11434`) |
| `OLLAMA_MODEL` | Ollama | Model name (default: `llama3.2`) |
| `OLLAMA_DEFAULT` | Ollama | Set to `true` to make Ollama the default LLM |
| `OPENAI_API_KEY` | OpenAI | **Required** to activate OpenAI providers |
| `OPENAI_BASE_URL` | OpenAI | Optional override (Azure, proxies) |
| `OPENAI_LLM_MODEL` | OpenAI | LLM model (default: `gpt-4o`) |
| `OPENAI_IMAGE_MODEL` | OpenAI | Image model (default: `dall-e-3`) |
| `OPENAI_DEFAULT` | OpenAI | Set to `true` to make OpenAI default for all 4 capabilities |
