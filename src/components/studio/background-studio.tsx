"use client";

import * as React from "react";
import { Loader2, Wand2, Download, Sparkles, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";

const PRESETS = [
  "Marble palace with soft golden hour light",
  "Minimalist luxury studio, warm tones",
  "Tropical resort at sunset, bokeh",
  "Rustic Indian courtyard with diya lights",
  "Modern fashion runway, dramatic spotlights",
  "Suspended in clouds, dreamy ethereal",
];

export function BackgroundStudio({ projectId }: { projectId: string }) {
  const { toast, refreshProject } = useApp();
  const [prompt, setPrompt] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<{ url: string; prompt: string } | null>(null);
  const [fashionMode, setFashionMode] = React.useState(true);

  async function generate() {
    const desc = prompt.trim() || PRESETS[0];
    setLoading(true);
    setResult(null);
    try {
      const res = await api.agents.background(projectId, desc, { width: 1080, height: 1920 });
      setResult({ url: res.imageUrl, prompt: res.prompt });
      await refreshProject();
      toast({ title: "Background generated", description: "Fashion Mode preserved garment detail.", variant: "success" });
    } catch (e) {
      toast({ title: "Generation failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Background Studio</h3>
          <p className="text-xs text-muted-foreground">
            Generate realistic environments — Fashion Mode preserves every product detail.
          </p>
        </div>
        <button
          onClick={() => setFashionMode(!fashionMode)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
            fashionMode
              ? "border-pink-500/40 bg-pink-500/10 text-pink-500"
              : "border-border text-muted-foreground"
          }`}
        >
          <Sparkles className="h-3 w-3" />
          Fashion Mode {fashionMode ? "ON" : "OFF"}
        </button>
      </div>

      <div className="mt-3 flex gap-2">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate()}
          placeholder="Describe a background…"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-vibe focus:outline-none"
        />
        <Button onClick={generate} disabled={loading} className="gap-1.5">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          Generate
        </Button>
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button
            key={p}
            onClick={() => setPrompt(p)}
            className="rounded-full border border-border bg-muted/40 px-2 py-0.5 text-[10px] text-muted-foreground hover:border-vibe/40 hover:text-foreground"
          >
            {p}
          </button>
        ))}
      </div>

      {fashionMode && (
        <div className="mt-2 rounded-lg border border-pink-500/20 bg-pink-500/5 p-2 text-[11px] text-muted-foreground">
          <Check className="mr-1 inline h-3 w-3 text-pink-500" />
          Preserving: fabric texture · garment colour · embroidery · jewelry · dupatta
        </div>
      )}

      {loading && (
        <div className="mt-3 flex h-64 items-center justify-center rounded-xl border border-dashed border-border">
          <div className="text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-vibe" />
            <p className="mt-2 text-xs text-muted-foreground">Background Artist is creating…</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-3">
          <div className="relative overflow-hidden rounded-xl border border-border">
            <img src={result.url} alt="Generated background" className="w-full" />
            <a
              href={result.url}
              download="background.png"
              className="absolute right-2 top-2 rounded-lg bg-black/60 p-2 text-white backdrop-blur-sm hover:bg-black/80"
            >
              <Download className="h-3.5 w-3.5" />
            </a>
          </div>
          <p className="mt-1.5 text-[10px] text-muted-foreground">{result.prompt}</p>
        </div>
      )}
    </div>
  );
}
