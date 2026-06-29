"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  LayoutDashboard,
  Image as ImageIcon,
  Layers,
  Plug,
  Palette,
  ArrowLeft,
  Menu,
  X,
  Sun,
  Moon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useApp } from "@/stores/app-store";
import { CommandBar } from "./command-bar";
import { ToastTray } from "./toast-tray";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { view, setView, activeProject, openProject } = useApp();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const navItems = [
    { id: "home", label: "Home", icon: LayoutDashboard, view: { kind: "home" as const } },
    { id: "brand", label: "Brand Memory", icon: Palette, view: { kind: "brand" as const } },
    { id: "providers", label: "AI Providers", icon: Plug, view: { kind: "providers" as const } },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-sidebar lg:flex">
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-vibe shadow-lg shadow-vibe/20">
            <span className="text-lg font-black text-vibe-foreground">S</span>
            <div className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-glow ring-2 ring-sidebar" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-bold tracking-tight text-sidebar-foreground">
              SocialVibe AI
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              Creative Operating System
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-2">
          {navItems.map((item) => {
            const active = view.kind === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setView(item.view)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}

          {activeProject && (
            <>
              <div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
                Active Project
              </div>
              <button
                onClick={() => openProject(activeProject.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  view.kind === "project"
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                <ImageIcon className="h-4 w-4 shrink-0" />
                <span className="truncate font-medium">{activeProject.name}</span>
              </button>
            </>
          )}

          <div className="px-3 pt-4 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70">
            Studios
          </div>
          {[
            { label: "Background Studio", icon: Layers },
            { label: "Coming soon", icon: Sparkles },
          ].map((s, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground/50"
            >
              <s.icon className="h-4 w-4" />
              <span className="font-medium">{s.label}</span>
            </div>
          ))}
        </nav>

        <div className="border-t border-sidebar-border px-5 py-3">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-vibe" />
            <span>Model-agnostic · Plugin-extensible</span>
          </div>
        </div>
      </aside>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileNavOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-border bg-sidebar lg:hidden"
            >
              <div className="flex items-center justify-between px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-vibe">
                    <span className="text-lg font-black text-vibe-foreground">S</span>
                  </div>
                  <div className="text-sm font-bold text-sidebar-foreground">SocialVibe AI</div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setMobileNavOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <nav className="space-y-1 px-3">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setView(item.view);
                        setMobileNavOpen(false);
                      }}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 glass border-b border-border">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileNavOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>

            {view.kind !== "home" && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setView({ kind: "home" })}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}

            <div className="hidden min-w-0 items-center gap-2 md:flex">
              <span className="text-sm font-medium text-foreground">
                {view.kind === "home" && "Dashboard"}
                {view.kind === "project" && activeProject?.name}
                {view.kind === "brand" && "Brand Memory"}
                {view.kind === "providers" && "AI Providers"}
                {view.kind === "export-guide" && "Export"}
              </span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </Button>
            </div>
          </div>
          <CommandBar />
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-auto border-t border-border bg-card/40">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
            <div className="flex items-center gap-2">
              <div className="flex h-5 w-5 items-center justify-center rounded gradient-vibe">
                <span className="text-[10px] font-black text-vibe-foreground">S</span>
              </div>
              <span className="font-semibold text-foreground">SocialVibe AI Studio</span>
              <span>· AI Creative Operating System</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-vibe" />
                Model-agnostic
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-glow" />
                Plugin-extensible
              </span>
            </div>
          </div>
        </footer>
      </div>

      <ToastTray />
    </div>
  );
}
