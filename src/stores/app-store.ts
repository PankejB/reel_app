"use client";

import { create } from "zustand";
import { api, type Project, type BrandMemory, type InterpretedPlan } from "@/lib/api-client";

export type View =
  | { kind: "home" }
  | { kind: "project"; projectId: string }
  | { kind: "brand" }
  | { kind: "providers" }
  | { kind: "export-guide"; projectId: string };

interface AppState {
  // Navigation
  view: View;
  setView: (view: View) => void;

  // Projects
  projects: Project[];
  loadingProjects: boolean;
  loadProjects: () => Promise<void>;
  activeProject: Project | null;
  loadingProject: boolean;
  openProject: (id: string) => Promise<void>;
  refreshProject: () => Promise<void>;
  createProject: (data: { name: string; description?: string; platform?: string; brandId?: string }) => Promise<Project>;

  // Brands
  brands: BrandMemory[];
  loadBrands: () => Promise<void>;

  // Command bar
  commandOpen: boolean;
  commandIntent: string;
  commandPlan: InterpretedPlan | null;
  commandLoading: boolean;
  commandError: string | null;
  setCommandOpen: (open: boolean) => void;
  setCommandIntent: (intent: string) => void;
  runCommand: () => Promise<void>;
  clearCommand: () => void;

  // Toast notifications
  toasts: { id: string; title: string; description?: string; variant: "default" | "success" | "error" }[];
  toast: (t: { title: string; description?: string; variant?: "default" | "success" | "error" }) => void;
  dismissToast: (id: string) => void;
}

export const useApp = create<AppState>((set, get) => ({
  view: { kind: "home" },
  setView: (view) => set({ view }),

  projects: [],
  loadingProjects: false,
  loadProjects: async () => {
    set({ loadingProjects: true });
    try {
      const projects = await api.projects.list();
      set({ projects, loadingProjects: false });
    } catch (e) {
      set({ loadingProjects: false });
      get().toast({ title: "Failed to load projects", description: e instanceof Error ? e.message : "", variant: "error" });
    }
  },
  activeProject: null,
  loadingProject: false,
  openProject: async (id) => {
    set({ loadingProject: true, view: { kind: "project", projectId: id } });
    try {
      const project = await api.projects.get(id);
      set({ activeProject: project, loadingProject: false });
    } catch (e) {
      set({ loadingProject: false });
      get().toast({ title: "Failed to open project", description: e instanceof Error ? e.message : "", variant: "error" });
    }
  },
  refreshProject: async () => {
    const { activeProject } = get();
    if (!activeProject) return;
    try {
      const project = await api.projects.get(activeProject.id);
      set({ activeProject: project });
    } catch {
      /* ignore */
    }
  },
  createProject: async (data) => {
    const project = await api.projects.create(data);
    set({ projects: [project, ...get().projects] });
    return project;
  },

  brands: [],
  loadBrands: async () => {
    try {
      const brands = await api.brand.list();
      set({ brands });
    } catch {
      /* ignore */
    }
  },

  commandOpen: false,
  commandIntent: "",
  commandPlan: null,
  commandLoading: false,
  commandError: null,
  setCommandOpen: (open) => set({ commandOpen: open, commandError: open ? get().commandError : null }),
  setCommandIntent: (intent) => set({ commandIntent: intent }),
  runCommand: async () => {
    const { commandIntent, activeProject } = get();
    if (!commandIntent.trim()) return;
    set({ commandLoading: true, commandError: null });
    try {
      const { plan } = await api.command.run(commandIntent, activeProject?.id);
      set({ commandPlan: plan, commandLoading: false });
    } catch (e) {
      set({ commandLoading: false, commandError: e instanceof Error ? e.message : "Command failed" });
    }
  },
  clearCommand: () => set({ commandIntent: "", commandPlan: null, commandError: null }),

  toasts: [],
  toast: (t) => {
    const id = Math.random().toString(36).slice(2);
    set({ toasts: [...get().toasts, { id, variant: "default", ...t }] });
    setTimeout(() => get().dismissToast(id), 4500);
  },
  dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
