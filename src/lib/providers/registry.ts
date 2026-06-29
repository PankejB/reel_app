// =============================================================================
// Provider Registry — the model-agnostic resolution layer.
// =============================================================================
//
// The registry holds providers keyed by capability. Business logic asks the
// registry for "the active llm.chat provider" and gets back an interface —
// never a concrete SDK. Swapping z-ai for OpenAI or Ollama is a config change.
//
// =============================================================================

import type {
  Capability,
  LLMProvider,
  VLMProvider,
  ImageGenProvider,
  ASRProvider,
  TTSProvider,
  VideoUnderstandingProvider,
  WebSearchProvider,
} from "./types";

type ProviderFor<C extends Capability> =
  C extends "llm.chat" ? LLMProvider :
  C extends "vlm.understand" ? VLMProvider :
  C extends "image.generate" ? ImageGenProvider :
  C extends "asr.transcribe" ? ASRProvider :
  C extends "tts.speak" ? TTSProvider :
  C extends "video.understand" ? VideoUnderstandingProvider :
  C extends "web.search" ? WebSearchProvider :
  never;

interface RegisteredProvider {
  slug: string;
  instance: unknown;
  isDefault: boolean;
  enabled: boolean;
}

class ProviderRegistry {
  private providers = new Map<Capability, RegisteredProvider[]>();

  /** Register a provider for a capability. */
  register<C extends Capability>(
    capability: C,
    provider: ProviderFor<C>,
    opts: { slug: string; isDefault?: boolean; enabled?: boolean },
  ): void {
    const list = this.providers.get(capability) ?? [];
    // de-duplicate by slug
    const filtered = list.filter((p) => p.slug !== opts.slug);
    filtered.push({
      slug: opts.slug,
      instance: provider,
      isDefault: opts.isDefault ?? false,
      enabled: opts.enabled ?? true,
    });
    // ensure exactly one default
    if (opts.isDefault) {
      for (const p of filtered) {
        if (p.slug !== opts.slug) p.isDefault = false;
      }
    } else if (!filtered.some((p) => p.isDefault)) {
      // if no default exists, make this the default
      filtered[filtered.length - 1].isDefault = true;
    }
    this.providers.set(capability, filtered);
  }

  /** Unregister a provider by slug. */
  unregister(slug: string): void {
    for (const [cap, list] of this.providers.entries()) {
      const filtered = list.filter((p) => p.slug !== slug);
      if (filtered.length === 0) {
        this.providers.delete(cap);
      } else {
        // reassign default if needed
        if (!filtered.some((p) => p.isDefault)) filtered[0].isDefault = true;
        this.providers.set(cap, filtered);
      }
    }
  }

  /** Get the active (default + enabled) provider for a capability. */
  get<C extends Capability>(capability: C): ProviderFor<C> {
    const list = this.providers.get(capability);
    if (!list || list.length === 0) {
      throw new ProviderUnavailableError(capability);
    }
    const active =
      list.find((p) => p.isDefault && p.enabled) ??
      list.find((p) => p.enabled) ??
      list[0];
    return active.instance as ProviderFor<C>;
  }

  /** Try to get a provider; return null if unavailable (no throw). */
  tryGet<C extends Capability>(capability: C): ProviderFor<C> | null {
    try {
      return this.get(capability);
    } catch {
      return null;
    }
  }

  /** List all registered providers for a capability. */
  list<C extends Capability>(capability: C): RegisteredProvider[] {
    return this.providers.get(capability) ?? [];
  }

  /** List all capabilities that have at least one enabled provider. */
  availableCapabilities(): Capability[] {
    const result: Capability[] = [];
    for (const [cap, list] of this.providers.entries()) {
      if (list.some((p) => p.enabled)) result.push(cap);
    }
    return result;
  }

  /** Set which provider slug is default for a capability. */
  setDefault(capability: Capability, slug: string): void {
    const list = this.providers.get(capability);
    if (!list) return;
    for (const p of list) p.isDefault = p.slug === slug;
  }

  /** Enable/disable a provider by slug. */
  setEnabled(slug: string, enabled: boolean): void {
    for (const list of this.providers.values()) {
      const p = list.find((x) => x.slug === slug);
      if (p) p.enabled = enabled;
    }
  }

  /** True if a capability has any enabled provider. */
  has(capability: Capability): boolean {
    const list = this.providers.get(capability);
    return !!list && list.some((p) => p.enabled);
  }
}

export class ProviderUnavailableError extends Error {
  constructor(public readonly capability: Capability) {
    super(
      `No provider available for capability "${capability}". Install a plugin that provides it.`,
    );
    this.name = "ProviderUnavailableError";
  }
}

// Singleton registry — the single source of truth for the running process.
export const registry = new ProviderRegistry();

// Convenience accessors used throughout the app. These hide the registry
// lookup so business logic reads cleanly while remaining model-agnostic.
export const AI = {
  llm: () => registry.get("llm.chat"),
  vlm: () => registry.tryGet("vlm.understand"),
  imageGen: () => registry.tryGet("image.generate"),
  asr: () => registry.tryGet("asr.transcribe"),
  tts: () => registry.tryGet("tts.speak"),
  video: () => registry.tryGet("video.understand"),
  search: () => registry.tryGet("web.search"),
};
