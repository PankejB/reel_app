"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Upload,
  Loader2,
  Sparkles,
  Trash2,
  Wand2,
  ImageIcon,
  Film,
  Music,
  AlertCircle,
  CheckCircle2,
  Lightbulb,
  History,
  RotateCcw,
  Bot,
  Layers,
  MessageSquare,
  Mic,
  Image as ImagePlus,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/stores/app-store";
import { api, type MediaAsset } from "@/lib/api-client";
import { BackgroundStudio } from "./background-studio";
import { ScriptStudio } from "./script-studio";
import { ThumbnailStudio } from "./thumbnail-studio";
import { VoiceoverStudio } from "./voiceover-studio";
import { SeoStudio } from "./seo-studio";

type Studio = "background" | "script" | "thumbnail" | "voiceover" | "seo" | null;

export function ProjectView({ projectId }: { projectId: string }) {
  const { activeProject, loadingProject, openProject, refreshProject, toast } = useApp();
  const [uploading, setUploading] = React.useState(false);
  const [analyzing, setAnalyzing] = React.useState<string | null>(null);
  const [studio, setStudio] = React.useState<Studio>(null);
  const fileInput = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    openProject(projectId);
  }, [projectId, openProject]);

  async function handleUpload(files: FileList) {
    if (!activeProject) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await api.media.upload(file, activeProject.id);
      }
      await refreshProject();
      toast({ title: "Media imported", description: `${files.length} file(s)`, variant: "success" });
    } catch (e) {
      toast({ title: "Upload failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setUploading(false);
    }
  }

  async function handleAnalyze(media: MediaAsset) {
    if (!activeProject) return;
    setAnalyzing(media.id);
    try {
      const result = await api.media.analyze(media.id, activeProject.id);
      await refreshProject();
      toast({
        title: "Analysis complete",
        description: result.summary.slice(0, 80) + (result.summary.length > 80 ? "…" : ""),
        variant: "success",
      });
    } catch (e) {
      toast({ title: "Analysis failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setAnalyzing(null);
    }
  }

  if (loadingProject || !activeProject) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-vibe" />
      </div>
    );
  }

  const media = activeProject.media ?? [];
  const suggestions = activeProject.suggestions ?? [];
  const decisions = activeProject.decisions ?? [];

  return (
    <div className="mx-auto max-w-7xl scroll-mt-40 px-4 py-6 sm:px-6">
      {/* Project header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{activeProject.platform}</Badge>
            {activeProject.brand && (
              <Badge className="border-vibe/30 bg-vibe/10 text-vibe hover:bg-vibe/10">
                {activeProject.brand.name}
              </Badge>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">
            {activeProject.name}
          </h1>
          {activeProject.description && (
            <p className="text-sm text-muted-foreground">{activeProject.description}</p>
          )}
        </div>
      </div>

      {/* Studio launcher strip */}
      <div className="mt-4 flex flex-wrap gap-2">
        {[
          { id: "background" as const, label: "Background Studio", icon: Layers },
          { id: "script" as const, label: "Script & Hooks", icon: MessageSquare },
          { id: "thumbnail" as const, label: "Thumbnails", icon: ImagePlus },
          { id: "voiceover" as const, label: "Voiceover", icon: Mic },
          { id: "seo" as const, label: "SEO & Hashtags", icon: TrendingUp },
        ].map((s) => {
          const Icon = s.icon;
          const active = studio === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setStudio(active ? null : s.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-vibe bg-vibe text-vibe-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-vibe/40 hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {s.label}
            </button>
          );
        })}
      </div>

      {/* Active studio panel */}
      {studio && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4"
        >
          {studio === "background" && <BackgroundStudio projectId={activeProject.id} />}
          {studio === "script" && <ScriptStudio projectId={activeProject.id} />}
          {studio === "thumbnail" && <ThumbnailStudio projectId={activeProject.id} />}
          {studio === "voiceover" && <VoiceoverStudio projectId={activeProject.id} />}
          {studio === "seo" && <SeoStudio projectId={activeProject.id} />}
        </motion.div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-[280px_1fr_320px]">
        {/* Media dock */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-foreground">Media</h2>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 gap-1.5 text-xs"
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
            >
              {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
              Import
            </Button>
            <input
              ref={fileInput}
              type="file"
              multiple
              accept="image/*,video/*,audio/*"
              className="hidden"
              onChange={(e) => e.target.files && handleUpload(e.target.files)}
            />
          </div>

          {media.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-6 text-center">
              <ImageIcon className="mx-auto h-8 w-8 text-muted-foreground/40" />
              <p className="mt-2 text-xs text-muted-foreground">
                Drop media here or click Import
              </p>
            </div>
          ) : (
            <div className="max-h-[480px] space-y-2 overflow-y-auto scrollbar-thin pr-1">
              {media.map((m) => (
                <MediaCard
                  key={m.id}
                  media={m}
                  onAnalyze={() => handleAnalyze(m)}
                  onDelete={async () => {
                    await api.media.remove(m.id);
                    refreshProject();
                  }}
                  analyzing={analyzing === m.id}
                />
              ))}
            </div>
          )}
        </div>

        {/* Preview / analysis */}
        <div className="rounded-2xl border border-border bg-card p-4">
          <h2 className="mb-3 text-sm font-semibold text-foreground">Preview & Analysis</h2>
          {media.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border">
              <p className="text-sm text-muted-foreground">Import media to begin</p>
            </div>
          ) : (
            <PreviewPanel media={media} />
          )}
        </div>

        {/* Suggestions + decision log */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <Lightbulb className="h-4 w-4 text-amber-glow" />
              <h2 className="text-sm font-semibold text-foreground">Suggestions</h2>
            </div>
            {suggestions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Analyze your media and the AI team will surface observations here.
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto scrollbar-thin pr-1">
                {suggestions.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-lg border border-border/60 bg-background/40 p-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="font-mono font-semibold text-vibe">{s.agentName}</span>
                      <span className="text-muted-foreground">·</span>
                      <span className="uppercase tracking-wide text-muted-foreground">{s.kind}</span>
                    </div>
                    <p className="mt-1 text-xs text-foreground">{s.text}</p>
                    {s.actionLabel && (
                      <button
                        onClick={() => api.suggestions.dismiss(s.id).then(refreshProject)}
                        className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-vibe hover:underline"
                      >
                        {s.actionLabel}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="mb-3 flex items-center gap-2">
              <History className="h-4 w-4 text-vibe" />
              <h2 className="text-sm font-semibold text-foreground">AI Decision Log</h2>
            </div>
            {decisions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Every AI action is recorded here — fully auditable and reversible.
              </p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto scrollbar-thin pr-1">
                {decisions.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-lg border border-border/60 bg-background/40 p-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold text-vibe">
                        {d.agentName}
                      </span>
                      {d.status === "REVERTED" ? (
                        <Badge variant="outline" className="h-4 text-[9px] text-muted-foreground">
                          reverted
                        </Badge>
                      ) : (
                        <button
                          onClick={() => api.decisions.revert(d.id).then(refreshProject)}
                          className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground hover:text-foreground"
                          title="Revert this decision"
                        >
                          <RotateCcw className="h-2.5 w-2.5" />
                          revert
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-foreground">{d.rationale}</p>
                    {d.providerId && (
                      <div className="mt-1 flex items-center gap-1 text-[9px] text-muted-foreground">
                        <Bot className="h-2.5 w-2.5" />
                        {d.providerId}
                        {d.modelName ? ` · ${d.modelName}` : ""}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Sub-components ----------

function MediaCard({
  media,
  onAnalyze,
  onDelete,
  analyzing,
}: {
  media: MediaAsset;
  onAnalyze: () => void;
  onDelete: () => void;
  analyzing: boolean;
}) {
  const Icon = media.type === "VIDEO" ? Film : media.type === "AUDIO" ? Music : ImageIcon;
  const analysis = JSON.parse(media.analysis || "{}");
  return (
    <div className="group rounded-xl border border-border/60 bg-background/40 p-2">
      <div className="flex items-start gap-2">
        {media.type === "IMAGE" ? (
          <img
            src={media.url}
            alt={media.originalName}
            className="h-12 w-12 shrink-0 rounded-md object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-muted">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-medium text-foreground">
            {media.originalName}
          </div>
          <div className="text-[10px] text-muted-foreground">
            {(media.sizeBytes / 1024).toFixed(0)} KB · {media.type}
          </div>
          {media.analysisStatus === "COMPLETE" && (
            <div className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] text-vibe">
              <CheckCircle2 className="h-2.5 w-2.5" />
              analyzed
            </div>
          )}
        </div>
      </div>
      <div className="mt-1.5 flex items-center gap-1">
        <Button
          size="sm"
          variant="ghost"
          className="h-6 gap-1 px-2 text-[10px]"
          onClick={onAnalyze}
          disabled={analyzing}
        >
          {analyzing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Wand2 className="h-3 w-3" />}
          {analyzing ? "Analyzing" : "Analyze"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 px-2 text-[10px] text-muted-foreground hover:text-red-500"
          onClick={onDelete}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}

function PreviewPanel({ media }: { media: MediaAsset[] }) {
  const [selectedId, setSelectedId] = React.useState(media[0]?.id);
  const selected = media.find((m) => m.id === selectedId) ?? media[0];
  const analysis = selected ? JSON.parse(selected.analysis || "{}") : null;

  if (!selected) return null;

  return (
    <div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-thin">
        {media.map((m) => (
          <button
            key={m.id}
            onClick={() => setSelectedId(m.id)}
            className={cn(
              "shrink-0 overflow-hidden rounded-md border-2",
              m.id === selected.id ? "border-vibe" : "border-transparent opacity-60 hover:opacity-100",
            )}
          >
            {m.type === "IMAGE" ? (
              <img src={m.url} alt="" className="h-10 w-10 object-cover" />
            ) : (
              <div className="flex h-10 w-10 items-center justify-center bg-muted">
                <Film className="h-4 w-4 text-muted-foreground" />
              </div>
            )}
          </button>
        ))}
      </div>

      {selected.type === "IMAGE" ? (
        <div className="relative overflow-hidden rounded-xl border border-border bg-black/40">
          <img src={selected.url} alt={selected.originalName} className="mx-auto max-h-80 object-contain" />
        </div>
      ) : (
        <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-border">
          <div className="text-center">
            <Film className="mx-auto h-10 w-10 text-muted-foreground/40" />
            <p className="mt-2 text-xs text-muted-foreground">{selected.originalName}</p>
          </div>
        </div>
      )}

      {analysis && selected.analysisStatus === "COMPLETE" ? (
        <div className="mt-3 space-y-2 text-xs">
          <div>
            <div className="font-semibold text-foreground">Summary</div>
            <p className="text-muted-foreground">{analysis.summary}</p>
          </div>
          {analysis.highlights?.length > 0 && (
            <div>
              <div className="font-semibold text-foreground">Highlights</div>
              <ul className="list-inside list-disc text-muted-foreground">
                {analysis.highlights.map((h: string, i: number) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          )}
          {analysis.issues?.length > 0 && (
            <div>
              <div className="font-semibold text-foreground">Issues</div>
              <ul className="list-inside list-disc text-amber-glow">
                {analysis.issues.map((h: string, i: number) => <li key={i}>{h}</li>)}
              </ul>
            </div>
          )}
          {analysis.productDetails?.length > 0 && (
            <div className="rounded-lg border border-pink-500/30 bg-pink-500/5 p-2">
              <div className="flex items-center gap-1 font-semibold text-pink-500">
                <Sparkles className="h-3 w-3" />
                Fashion Mode: details to preserve
              </div>
              <p className="mt-0.5 text-muted-foreground">{analysis.productDetails.join(", ")}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
          <AlertCircle className="h-3.5 w-3.5" />
          Click "Analyze" on this media to let the AI team assess it.
        </div>
      )}
    </div>
  );
}
