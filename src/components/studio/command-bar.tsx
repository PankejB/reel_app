"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  Loader2,
  X,
  Check,
  AlertCircle,
  Bot,
  Clock,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/stores/app-store";
import { api } from "@/lib/api-client";

const AGENT_COLORS: Record<string, string> = {
  CreativeDirector: "text-vibe",
  VideoEditor: "text-amber-glow",
  BackgroundArtist: "text-emerald-500",
  FashionExpert: "text-pink-500",
  ScriptWriter: "text-cyan-500",
  VoiceArtist: "text-violet-500",
  ThumbnailArtist: "text-orange-500",
  MarketingExpert: "text-rose-500",
  BrandManager: "text-teal-500",
  SEOExpert: "text-lime-500",
  AnalyticsAdvisor: "text-sky-500",
};

export function CommandBar() {
  const {
    commandOpen,
    setCommandOpen,
    commandIntent,
    setCommandIntent,
    commandPlan,
    commandLoading,
    commandError,
    runCommand,
    clearCommand,
    activeProject,
  } = useApp();

  const [examples, setExamples] = React.useState<string[]>([]);
  React.useEffect(() => {
    api.command.suggest().then(setExamples).catch(() => {});
  }, []);

  return (
    <div className="border-t border-border/60 bg-background/40 px-4 pb-3 pt-2 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 focus-within:border-vibe/50 focus-within:ring-2 focus-within:ring-vibe/15">
          <Sparkles className="h-4 w-4 shrink-0 text-vibe" />
          <input
            value={commandIntent}
            onChange={(e) => setCommandIntent(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                runCommand();
              }
            }}
            placeholder={
              activeProject
                ? `Tell me what to do with "${activeProject.name}"…`
                : "Ask anything — \"make this viral\", \"generate hooks\", \"create a luxury background\"…"
            }
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          {commandIntent && (
            <button
              onClick={() => {
                clearCommand();
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={runCommand}
            disabled={commandLoading || !commandIntent.trim()}
            className="inline-flex items-center gap-1.5 rounded-lg gradient-vibe px-3 py-1.5 text-xs font-semibold text-vibe-foreground disabled:opacity-40"
          >
            {commandLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Run
          </button>
        </div>

        {/* Example chips */}
        {!commandPlan && !commandLoading && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {examples.slice(0, 5).map((ex) => (
              <button
                key={ex}
                onClick={() => {
                  setCommandIntent(ex);
                  setCommandOpen(true);
                }}
                className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:border-vibe/40 hover:text-foreground"
              >
                {ex}
              </button>
            ))}
          </div>
        )}

        {/* Error */}
        <AnimatePresence>
          {commandError && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-500"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              {commandError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Plan */}
        <AnimatePresence>
          {commandPlan && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-2 overflow-hidden rounded-xl border border-vibe/30 bg-vibe/5"
            >
              <div className="flex items-center justify-between border-b border-vibe/20 px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Bot className="h-4 w-4 text-vibe" />
                  <span className="text-sm font-semibold text-foreground">
                    {commandPlan.objective}
                  </span>
                </div>
                <button
                  onClick={clearCommand}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="px-4 py-3">
                <p className="text-sm leading-6 text-muted-foreground">
                  {commandPlan.summary}
                </p>

                {commandPlan.steps.length > 0 && (
                  <div className="mt-3 space-y-1.5">
                    {commandPlan.steps.map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 rounded-lg bg-background/60 px-3 py-2"
                      >
                        <span
                          className={cn(
                            "mt-0.5 font-mono text-[10px] font-bold",
                            AGENT_COLORS[step.agent] ?? "text-vibe",
                          )}
                        >
                          {step.agent}
                        </span>
                        <div className="flex-1">
                          <div className="text-sm text-foreground">
                            {step.description}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-[10px] text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                              <Zap className="h-2.5 w-2.5" />
                              {step.capability}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Bot className="h-2.5 w-2.5" />
                              {step.action}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      ~{Math.round(commandPlan.estimatedMs / 1000)}s
                    </span>
                    <span>
                      Confidence: {Math.round(commandPlan.confidence * 100)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={clearCommand}
                      className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={clearCommand}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-vibe px-3 py-1.5 text-xs font-semibold text-vibe-foreground hover:bg-vibe/90"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Acknowledge
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
