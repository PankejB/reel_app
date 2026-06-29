"use client";

import * as React from "react";
import { Loader2, Wand2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";

export function ThumbnailStudio({ projectId }: { projectId: string }) {
  const { toast, refreshProject } = useApp();
  const [topic, setTopic] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [options, setOptions] = React.useState<{ url: string; prompt: string }[]>([]);

  async function generate() {
    if (!topic.trim()) return;
    setLoading(true);
    setOptions([]);
    try {
      const res = await api.agents.thumbnails(projectId, topic, 3);
      setOptions(res.options);
      await refreshProject();
      toast({ title: `${res.options.length} thumbnails generated`, variant: "success" });
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold text-foreground">Thumbnail Studio</h3>
      <p className="text-xs text-muted-foreground">
        Thumbnail Artist generates click-worthy options in your brand style.
      </p>

      <div className="mt-3 flex gap-2">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && generate()}
          placeholder="What's the video topic?"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-vibe focus:outline-none"
        />
        <Button onClick={generate} disabled={loading || !topic.trim()} className="gap-1.5">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          Generate 3
        </Button>
      </div>

      {loading && (
        <div className="mt-3 flex h-48 items-center justify-center rounded-xl border border-dashed border-border">
          <div className="text-center">
            <Loader2 className="mx-auto h-6 w-6 animate-spin text-vibe" />
            <p className="mt-2 text-xs text-muted-foreground">Creating 3 thumbnail options…</p>
          </div>
        </div>
      )}

      {options.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {options.map((opt, i) => (
            <div key={i} className="group relative overflow-hidden rounded-lg border border-border">
              <img src={opt.url} alt={`Thumbnail ${i + 1}`} className="aspect-[9/16] w-full object-cover" />
              <a
                href={opt.url}
                download={`thumbnail-${i + 1}.png`}
                className="absolute right-1.5 top-1.5 rounded bg-black/60 p-1.5 text-white opacity-0 backdrop-blur-sm transition-opacity hover:bg-black/80 group-hover:opacity-100"
              >
                <Download className="h-3 w-3" />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
