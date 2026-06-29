"use client";

import * as React from "react";
import { Loader2, Wand2, Copy, Check, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";

export function SeoStudio({ projectId }: { projectId: string }) {
  const { toast, refreshProject } = useApp();
  const [topic, setTopic] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ title: string; description: string; hashtags: string[]; trendingTopics: string[] } | null>(null);
  const [copied, setCopied] = React.useState(false);

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const res = await api.agents.seo(projectId, topic);
      setResult(res);
      await refreshProject();
      toast({ title: "SEO pack generated", variant: "success" });
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setLoading(false);
    }
  }

  function copyAll() {
    if (!result) return;
    const text = `${result.title}\n\n${result.description}\n\n${result.hashtags.map((h) => `#${h}`).join(" ")}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">SEO & Hashtags</h3>
          <p className="text-xs text-muted-foreground">
            SEO Specialist + live web search for trending context.
          </p>
        </div>
        {result && (
          <Button size="sm" variant="ghost" onClick={copyAll} className="gap-1.5 text-xs">
            {copied ? <Check className="h-3 w-3 text-vibe" /> : <Copy className="h-3 w-3" />}
            Copy all
          </Button>
        )}
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate()}
          placeholder="Topic / niche"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-vibe focus:outline-none"
        />
        <Button onClick={generate} disabled={loading || !topic.trim()} size="sm" className="gap-1.5">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          Generate
        </Button>
      </div>

      {result && (
        <div className="mt-3 space-y-2.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Title</div>
            <p className="text-sm font-semibold text-foreground">{result.title}</p>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Description</div>
            <p className="text-xs text-muted-foreground">{result.description}</p>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">Hashtags</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {result.hashtags.map((h, i) => (
                <span key={i} className="rounded-full bg-vibe/10 px-2 py-0.5 text-[10px] text-vibe">
                  #{h}
                </span>
              ))}
            </div>
          </div>
          {result.trendingTopics.length > 0 && (
            <div className="rounded-lg border border-amber-glow/20 bg-amber-glow/5 p-2.5">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-amber-glow">
                <TrendingUp className="h-3 w-3" />
                TRENDING NOW
              </div>
              <ul className="mt-1 list-inside list-disc text-[11px] text-muted-foreground">
                {result.trendingTopics.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
