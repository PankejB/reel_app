"use client";

import * as React from "react";
import { Loader2, Wand2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";

export function ScriptStudio({ projectId }: { projectId: string }) {
  const { toast, refreshProject } = useApp();
  const [brief, setBrief] = React.useState("");
  const [platform, setPlatform] = React.useState("REEL");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ hooks: string[]; caption: string; cta: string; hashtags: string[] } | null>(null);
  const [copied, setCopied] = React.useState<string | null>(null);

  async function generate() {
    if (!brief.trim()) return;
    setLoading(true);
    try {
      const res = await api.agents.script(projectId, brief, platform);
      setResult(res);
      await refreshProject();
      toast({ title: "Script generated", variant: "success" });
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setLoading(false);
    }
  }

  function copy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold text-foreground">Script & Hooks Studio</h3>
      <p className="text-xs text-muted-foreground">
        Script Writer generates hooks, captions, and CTAs in your brand voice.
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={brief}
          onChange={(e) => setBrief(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate()}
          placeholder="What's the video about?"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-vibe focus:outline-none"
        />
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="rounded-lg border border-border bg-background px-2 py-2 text-sm focus:border-vibe focus:outline-none"
        >
          <option value="REEL">Reel</option>
          <option value="SHORTS">Shorts</option>
          <option value="TIKTOK">TikTok</option>
        </select>
        <Button onClick={generate} disabled={loading || !brief.trim()} className="gap-1.5">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          Generate
        </Button>
      </div>

      {result && (
        <div className="mt-3 space-y-3">
          {result.hooks.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-semibold text-foreground">Hooks</div>
              <div className="space-y-1.5">
                {result.hooks.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 rounded-lg border border-border/60 bg-background/40 p-2.5">
                    <span className="font-mono text-[10px] font-bold text-vibe">{i + 1}</span>
                    <p className="flex-1 text-xs text-foreground">{h}</p>
                    <button onClick={() => copy(h, `hook-${i}`)} className="text-muted-foreground hover:text-vibe">
                      {copied === `hook-${i}` ? <Check className="h-3 w-3 text-vibe" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          {result.caption && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <div className="text-xs font-semibold text-foreground">Caption</div>
                <button onClick={() => copy(result.caption, "caption")} className="text-muted-foreground hover:text-vibe">
                  {copied === "caption" ? <Check className="h-3 w-3 text-vibe" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
              <p className="rounded-lg border border-border/60 bg-background/40 p-2.5 text-xs text-foreground">
                {result.caption}
              </p>
            </div>
          )}
          {result.cta && (
            <div>
              <div className="mb-1 text-xs font-semibold text-foreground">Call to Action</div>
              <p className="rounded-lg border border-amber-glow/30 bg-amber-glow/5 p-2.5 text-xs text-amber-glow">
                {result.cta}
              </p>
            </div>
          )}
          {result.hashtags.length > 0 && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <div className="text-xs font-semibold text-foreground">Hashtags</div>
                <button onClick={() => copy(result.hashtags.map((h) => `#${h}`).join(" "), "tags")} className="text-muted-foreground hover:text-vibe">
                  {copied === "tags" ? <Check className="h-3 w-3 text-vibe" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {result.hashtags.map((h, i) => (
                  <span key={i} className="rounded-full bg-vibe/10 px-2 py-0.5 text-[10px] text-vibe">
                    #{h}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
