"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Upload,
  Sparkles,
  Image as ImageIcon,
  Layers,
  Wand2,
  MessageSquare,
  Mic,
  Layers3,
  Plus,
  Clock,
  Bot,
  Palette,
  Plug,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/stores/app-store";
import { api } from "@/lib/api-client";

const PRIMARY_ACTIONS = [
  { icon: Upload, label: "Import Media", desc: "Drag in video, images, or audio", color: "text-vibe" },
  { icon: Sparkles, label: "Create a Reel", desc: "One-click auto-edit pipeline", color: "text-amber-glow" },
  { icon: Layers, label: "Change Background", desc: "Isolate subject + generate environment", color: "text-emerald-500" },
  { icon: Wand2, label: "Enhance Quality", desc: "Upscale, restore, color-correct", color: "text-cyan-500" },
  { icon: MessageSquare, label: "Generate Captions", desc: "ASR + styled subtitles", color: "text-pink-500" },
  { icon: Mic, label: "Voiceover", desc: "TTS in any voice", color: "text-violet-500" },
  { icon: Layers3, label: "Batch Create", desc: "Multi-platform variants", color: "text-orange-500" },
];

const AGENTS = [
  { name: "Creative Director", domain: "Strategy & coordination", icon: "🧠" },
  { name: "Video Editor", domain: "Cutting & pacing", icon: "✂️" },
  { name: "Background Artist", domain: "Environments", icon: "🖼️" },
  { name: "Fashion Expert", domain: "Apparel preservation", icon: "👗" },
  { name: "Script Writer", domain: "Copy & hooks", icon: "✍️" },
  { name: "Voice Artist", domain: "Voiceover", icon: "🎙️" },
  { name: "Thumbnail Artist", domain: "Click-worthy covers", icon: "🎨" },
  { name: "Marketing Expert", domain: "Platform strategy", icon: "📈" },
  { name: "Brand Manager", domain: "Identity consistency", icon: "🎯" },
  { name: "SEO Specialist", domain: "Discoverability", icon: "🔍" },
];

export function HomeView() {
  const { projects, loadProjects, openProject, createProject, setView, toast } = useApp();
  const [showCreate, setShowCreate] = React.useState(false);
  const [newName, setNewName] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  React.useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const p = await createProject({ name: newName.trim() });
      setNewName("");
      setShowCreate(false);
      toast({ title: "Project created", description: p.name, variant: "success" });
      openProject(p.id);
    } catch (e) {
      toast({ title: "Failed to create project", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8"
      >
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-vibe/10 blur-3xl" />
        <div className="relative">
          <Badge className="border-vibe/30 bg-vibe/10 text-vibe hover:bg-vibe/10">
            <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-vibe" />
            AI Creative Operating System
          </Badge>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
            Welcome back. <span className="gradient-vibe-text">What should we create?</span>
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Tell the studio what you want in plain language. A coalition of AI agents
            analyzes, decides, and executes — you make the creative calls.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={() => setShowCreate(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              New Project
            </Button>
            <Button variant="outline" onClick={() => setView({ kind: "providers" })} className="gap-2">
              <Plug className="h-4 w-4" />
              Manage AI Providers
            </Button>
            <Button variant="outline" onClick={() => setView({ kind: "brand" })} className="gap-2">
              <Palette className="h-4 w-4" />
              Brand Memory
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Primary actions */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {PRIMARY_ACTIONS.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.03 }}
              onClick={() => {
                if (action.label === "Import Media" || action.label === "Create a Reel") {
                  if (projects.length === 0) {
                    setShowCreate(true);
                  } else {
                    openProject(projects[0].id);
                  }
                } else {
                  setView({ kind: "providers" });
                }
              }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-vibe/40 hover:shadow-lg hover:shadow-vibe/5"
            >
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-vibe/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <Icon className={cn("h-6 w-6", action.color)} />
              <div className="mt-2.5 text-sm font-semibold text-foreground">
                {action.label}
              </div>
              <div className="mt-0.5 text-xs text-muted-foreground">{action.desc}</div>
            </motion.button>
          );
        })}
      </div>

      {/* Recent projects */}
      <div className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">Recent Projects</h2>
          <Button variant="ghost" size="sm" onClick={() => setShowCreate(true)} className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            New
          </Button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/40 p-10 text-center">
            <ImageIcon className="mx-auto h-10 w-10 text-muted-foreground/40" />
            <h3 className="mt-3 text-sm font-semibold text-foreground">No projects yet</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Create your first project to start creating with AI.
            </p>
            <Button onClick={() => setShowCreate(true)} className="mt-4 gap-1.5" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Create Project
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => openProject(p.id)}
                className="group flex flex-col rounded-2xl border border-border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-vibe/40"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="text-[10px]">
                    {p.platform}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {p._count?.media ?? 0} media · {p._count?.decisions ?? 0} AI actions
                  </span>
                </div>
                <h3 className="mt-2 truncate text-sm font-semibold text-foreground">
                  {p.name}
                </h3>
                {p.description && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {p.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {new Date(p.updatedAt).toLocaleDateString()}
                  <ArrowRight className="ml-auto h-3 w-3 text-vibe opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Agent coalition */}
      <div className="mt-8">
        <div className="mb-3 flex items-center gap-2">
          <Bot className="h-4 w-4 text-vibe" />
          <h2 className="text-lg font-bold text-foreground">Your AI Creative Team</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {AGENTS.map((agent, i) => (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + i * 0.03 }}
              className="rounded-xl border border-border bg-card p-3"
            >
              <div className="text-2xl">{agent.icon}</div>
              <div className="mt-1.5 text-xs font-semibold text-foreground">
                {agent.name}
              </div>
              <div className="mt-0.5 text-[10px] text-muted-foreground">
                {agent.domain}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6"
          >
            <h3 className="text-lg font-bold text-foreground">New Project</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Give your project a name. You can import media and start creating right away.
            </p>
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="e.g. Saree Collection Launch"
              className="mt-4 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm focus:border-vibe focus:outline-none focus:ring-2 focus:ring-vibe/15"
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={creating || !newName.trim()} className="gap-1.5">
                {creating ? "Creating…" : "Create"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
