"use client";

import * as React from "react";
import { Loader2, Wand2, Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";

export function VoiceoverStudio({ projectId }: { projectId: string }) {
  const { toast, refreshProject } = useApp();
  const [text, setText] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [audio, setAudio] = React.useState<{ url: string; mimeType: string } | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const ref = React.useRef<HTMLAudioElement>(null);

  async function generate() {
    if (!text.trim()) return;
    setLoading(true);
    setAudio(null);
    try {
      const res = await api.agents.voiceover(projectId, text);
      setAudio({ url: res.audioUrl, mimeType: res.mimeType });
      await refreshProject();
      toast({ title: "Voiceover generated", variant: "success" });
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setLoading(false);
    }
  }

  function togglePlay() {
    if (!ref.current) return;
    if (playing) {
      ref.current.pause();
      setPlaying(false);
    } else {
      ref.current.play();
      setPlaying(true);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <h3 className="text-sm font-semibold text-foreground">Voiceover Studio</h3>
      <p className="text-xs text-muted-foreground">
        Voice Artist generates natural speech from your script.
      </p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Paste your script here…"
        className="mt-3 w-full resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-vibe focus:outline-none"
      />

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">{text.length} chars</span>
        <Button onClick={generate} disabled={loading || !text.trim()} size="sm" className="gap-1.5">
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Wand2 className="h-3.5 w-3.5" />}
          Generate Voice
        </Button>
      </div>

      {audio && (
        <div className="mt-3 flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3">
          <button
            onClick={togglePlay}
            className="flex h-10 w-10 items-center justify-center rounded-full gradient-vibe text-vibe-foreground"
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <div className="flex-1">
            <div className="text-xs font-medium text-foreground">Voiceover ready</div>
            <div className="text-[10px] text-muted-foreground">{audio.mimeType}</div>
          </div>
          <a href={audio.url} download="voiceover.mp3" className="text-xs text-vibe hover:underline">
            Download
          </a>
        </div>
      )}

      <audio ref={ref} src={audio?.url} onEnded={() => setPlaying(false)} className="hidden" />
    </div>
  );
}
