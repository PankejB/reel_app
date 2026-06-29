"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Plug,
  Check,
  Cloud,
  HardDrive,
  Wifi,
  Shield,
  MessageSquare,
  Eye,
  ImagePlus,
  AudioLines,
  Volume2,
  Video,
  Globe,
  Plus,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { useApp } from "@/stores/app-store";
import { capabilityIcons } from "@/lib/providers/types";

const CAP_ICON: Record<string, React.ComponentType<{ className?: string }>> = {
  "llm.chat": MessageSquare,
  "vlm.understand": Eye,
  "image.generate": ImagePlus,
  "asr.transcribe": AudioLines,
  "tts.speak": Volume2,
  "video.understand": Video,
  "web.search": Globe,
};

interface CapabilityInfo {
  capability: string;
  label: string;
  providers: { slug: string; isDefault: boolean; enabled: boolean }[];
  available: boolean;
}
interface BuiltIn {
  slug: string;
  name: string;
  category: string;
  capabilities: string[];
  description: string;
  offline: boolean;
  free: boolean;
  isBuiltin: boolean;
}
interface Installable {
  slug: string;
  name: string;
  category: string;
  capabilities: string[];
  description: string;
  offline: boolean;
  free: boolean;
  author: string;
  homepage: string;
}

export function ProvidersView() {
  const { toast } = useApp();
  const [data, setData] = React.useState<{
    capabilities: CapabilityInfo[];
    builtIn: BuiltIn[];
    installable: Installable[];
  } | null>(null);

  React.useEffect(() => {
    api.providers.list().then(setData).catch(() => {});
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-2">
        <Plug className="h-5 w-5 text-vibe" />
        <h1 className="text-2xl font-bold text-foreground">AI Providers</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        SocialVibe is fully <strong className="text-foreground">model-agnostic</strong>. Every AI
        capability is a standardized interface. Swap providers without touching business logic or UI.
      </p>

      {/* Model-agnostic explainer */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 rounded-2xl border border-vibe/30 bg-vibe/5 p-4"
      >
        <div className="flex items-start gap-3">
          <Shield className="mt-0.5 h-5 w-5 shrink-0 text-vibe" />
          <div className="text-sm leading-6 text-foreground">
            <strong>The architecture guarantee:</strong> Agents and the UI depend only on
            capability interfaces (e.g. <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-vibe">llm.chat</code>),
            never on a concrete SDK. Replacing Z.ai with OpenAI, Ollama, or Claude is a registry
            change — zero code edits. New providers install as plugins.
          </div>
        </div>
      </motion.div>

      {/* Capabilities + active providers */}
      {data && (
        <div className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Capabilities & Active Providers
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {data.capabilities.map((cap) => {
              const Icon = CAP_ICON[cap.capability] ?? Plug;
              return (
                <div key={cap.capability} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-vibe/10 text-vibe">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{cap.label}</div>
                        <code className="text-[10px] text-muted-foreground">{cap.capability}</code>
                      </div>
                    </div>
                    {cap.available ? (
                      <Badge className="bg-emerald-500/10 text-emerald-500">
                        <Check className="mr-1 h-2.5 w-2.5" /> Active
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Unavailable</Badge>
                    )}
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {cap.providers.map((p) => (
                      <div key={p.slug} className="flex items-center justify-between rounded-lg bg-background/40 px-2.5 py-1.5 text-xs">
                        <span className="font-mono text-foreground">{p.slug}</span>
                        <div className="flex items-center gap-1.5">
                          {p.isDefault && <Badge className="bg-vibe/10 text-[9px] text-vibe">DEFAULT</Badge>}
                          {p.enabled ? (
                            <Badge variant="outline" className="text-[9px] text-emerald-500">enabled</Badge>
                          ) : (
                            <Badge variant="outline" className="text-[9px] text-muted-foreground">disabled</Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Built-in providers */}
      {data && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Built-in Providers
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.builtIn.map((p) => (
              <div key={p.slug} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-vibe">
                    <Cloud className="h-4.5 w-4.5 text-vibe-foreground" />
                  </div>
                  <Badge className="bg-emerald-500/10 text-emerald-500">Installed</Badge>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-foreground">{p.name}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.capabilities.map((c) => (
                    <span key={c} className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Installable providers (community) */}
      {data && (
        <div className="mt-8">
          <div className="mb-3 flex items-center gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Installable Providers
            </h2>
            <Info className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <p className="mb-3 text-xs text-muted-foreground">
            These providers implement the same standardized interfaces. Installing one swaps the
            engine behind its capability — no business logic or UI changes required.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.installable.map((p) => (
              <div key={p.slug} className="flex flex-col rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${p.offline ? "bg-amber-glow/10 text-amber-glow" : "bg-vibe/10 text-vibe"}`}>
                    {p.offline ? <HardDrive className="h-4.5 w-4.5" /> : <Cloud className="h-4.5 w-4.5" />}
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {p.offline ? (
                      <Badge className="bg-amber-glow/10 text-amber-glow">
                        <Wifi className="mr-1 h-2.5 w-2.5" /> Offline
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">Cloud</Badge>
                    )}
                    {p.free ? (
                      <Badge className="bg-emerald-500/10 text-emerald-500">Free</Badge>
                    ) : (
                      <Badge variant="outline" className="text-muted-foreground">BYO Key</Badge>
                    )}
                  </div>
                </div>
                <h3 className="mt-2.5 text-sm font-semibold text-foreground">{p.name}</h3>
                <p className="mt-0.5 flex-1 text-xs text-muted-foreground">{p.description}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {p.capabilities.map((c) => (
                    <span key={c} className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[9px] text-muted-foreground">
                      {c}
                    </span>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 gap-1.5 text-xs"
                  onClick={() =>
                    toast({
                      title: "Plugin install (preview)",
                      description: `In the desktop build, "${p.name}" would download and register against ${p.capabilities.join(", ")}.`,
                    })
                  }
                >
                  <Plus className="h-3 w-3" />
                  Install
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
