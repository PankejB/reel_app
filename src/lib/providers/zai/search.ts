// z-ai backed web search provider (uses the functions.invoke web_search).
import ZAI from "z-ai-web-dev-sdk";
import type { WebSearchProvider, SearchResult } from "../types";

let zaiInstance: ZAI | null = null;
async function getClient(): Promise<ZAI> {
  if (!zaiInstance) zaiInstance = await ZAI.create();
  return zaiInstance;
}

export class ZaiSearchProvider implements WebSearchProvider {
  readonly capability = "web.search" as const;
  readonly displayName = "Z.ai Web Search (Built-in)";
  readonly description =
    "Real-time web search for trending topics, hashtags, and research.";
  readonly offline = false;
  readonly free = true;

  async search(
    query: string,
    options?: { maxResults?: number },
  ): Promise<SearchResult[]> {
    const zai = await getClient();
    const results = await zai.functions.invoke("web_search", {
      query,
      num: options?.maxResults ?? 8,
    });
    return (results ?? []).map((r) => ({
      title: r.name,
      url: r.url,
      snippet: r.snippet,
      publishedAt: r.date,
    }));
  }
}
