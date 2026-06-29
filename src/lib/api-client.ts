// Typed API client for the frontend.
// All fetch calls go through here so error handling + types are centralized.

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error?.message ?? "Request failed");
  }
  return json.data as T;
}

// ---- Types (mirror of Prisma models, simplified for client) ----

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  platform: string;
  status: string;
  brandId?: string | null;
  brand?: BrandMemory | null;
  thumbnailUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  media?: MediaAsset[];
  decisions?: AIDecision[];
  suggestions?: Suggestion[];
  exports?: ExportJob[];
  _count?: { media: number; decisions: number };
}

export interface MediaAsset {
  id: string;
  projectId: string;
  type: string;
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  analysis: string;
  analysisStatus: string;
  createdAt: string;
}

export interface AIDecision {
  id: string;
  projectId: string;
  agentName: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  rationale: string;
  params: string;
  result: string;
  providerId?: string | null;
  modelName?: string | null;
  status: string;
  createdAt: string;
}

export interface Suggestion {
  id: string;
  projectId: string;
  agentName: string;
  kind: string;
  text: string;
  actionLabel?: string | null;
  actionType?: string | null;
  actionParams: string;
  status: string;
  createdAt: string;
}

export interface BrandMemory {
  id: string;
  name: string;
  isDefault: boolean;
  colors: string;
  fonts: string;
  toneOfVoice?: string | null;
  ctaStyle?: string | null;
  description?: string | null;
  logoUrl?: string | null;
  _count?: { projects: number };
}

export interface ExportJob {
  id: string;
  projectId: string;
  platform: string;
  aspectRatio: string;
  durationSec: number;
  settings: string;
  status: string;
  outputPath?: string | null;
  createdAt: string;
}

// ---- API endpoints ----

export const api = {
  projects: {
    list: () => req<Project[]>("/api/projects"),
    get: (id: string) => req<Project>(`/api/projects/${id}`),
    create: (data: { name: string; description?: string; platform?: string; brandId?: string }) =>
      req<Project>("/api/projects", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: Partial<Project>) =>
      req<Project>(`/api/projects/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    remove: (id: string) => req<{ id: string }>(`/api/projects/${id}`, { method: "DELETE" }),
  },
  media: {
    upload: async (file: File, projectId: string): Promise<MediaAsset> => {
      const form = new FormData();
      form.append("file", file);
      form.append("projectId", projectId);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error?.message ?? "Upload failed");
      return json.data;
    },
    analyze: (mediaId: string, projectId: string) =>
      req<{ summary: string; scenes: unknown[]; highlights: string[]; issues: string[]; suggestedHooks: string[]; productDetails?: string[] }>(
        "/api/media/analyze",
        { method: "POST", body: JSON.stringify({ mediaId, projectId }) },
      ),
    remove: (id: string) => req<{ id: string }>(`/api/media/${id}`, { method: "DELETE" }),
  },
  command: {
    run: (intent: string, projectId?: string) =>
      req<{ plan: InterpretedPlan; intent: string }>("/api/command", {
        method: "POST",
        body: JSON.stringify({ intent, projectId }),
      }),
    suggest: () => req<string[]>("/api/command"),
  },
  agents: {
    script: (projectId: string, brief: string, platform?: string) =>
      req<{ hooks: string[]; caption: string; cta: string; hashtags: string[] }>(
        "/api/agents/script",
        { method: "POST", body: JSON.stringify({ projectId, brief, platform }) },
      ),
    background: (projectId: string, description: string, opts?: { width?: number; height?: number }) =>
      req<{ imageUrl: string; prompt: string; width: number; height: number }>(
        "/api/agents/background",
        { method: "POST", body: JSON.stringify({ projectId, description, ...opts }) },
      ),
    thumbnails: (projectId: string, topic: string, count?: number) =>
      req<{ options: { url: string; prompt: string }[] }>(
        "/api/agents/thumbnails",
        { method: "POST", body: JSON.stringify({ projectId, topic, count }) },
      ),
    seo: (projectId: string, topic: string, platform?: string) =>
      req<{ title: string; description: string; hashtags: string[]; trendingTopics: string[] }>(
        "/api/agents/seo",
        { method: "POST", body: JSON.stringify({ projectId, topic, platform }) },
      ),
    voiceover: (projectId: string, text: string, voice?: string) =>
      req<{ audioUrl: string; mimeType: string; text: string; voice?: string }>(
        "/api/agents/voiceover",
        { method: "POST", body: JSON.stringify({ projectId, text, voice }) },
      ),
    captions: (projectId: string, opts: { audioUrl?: string; brief?: string; language?: string }) =>
      req<{ text: string; segments: { text: string; startMs: number; endMs: number }[]; styledLines: string[] }>(
        "/api/agents/captions",
        { method: "POST", body: JSON.stringify({ projectId, ...opts }) },
      ),
  },
  brand: {
    list: () => req<BrandMemory[]>("/api/brand"),
    create: (data: { name: string; description?: string; colors?: string[]; fonts?: string[]; toneOfVoice?: string; ctaStyle?: string; isDefault?: boolean }) =>
      req<BrandMemory>("/api/brand", { method: "POST", body: JSON.stringify(data) }),
  },
  providers: {
    list: () =>
      req<{
        capabilities: { capability: string; label: string; providers: { slug: string; isDefault: boolean; enabled: boolean }[]; available: boolean }[];
        builtIn: unknown[];
        installable: unknown[];
      }>("/api/providers"),
  },
  export: {
    list: () => req<{ platform: string; label: string; aspectRatio: string; resolution: string; fps: number; duration: string; codec: string }[]>("/api/export"),
    create: (projectId: string, platform: string) =>
      req<{ job: ExportJob; preset: { label: string; aspectRatio: string; resolution: string; fps: number; duration: string; codec: string } }>("/api/export", {
        method: "POST",
        body: JSON.stringify({ projectId, platform }),
      }),
  },
  suggestions: {
    dismiss: (id: string) => req(`/api/suggestions/${id}`, { method: "PATCH", body: JSON.stringify({ status: "DISMISSED" }) }),
  },
  decisions: {
    revert: (id: string) => req(`/api/decisions/${id}`, { method: "PATCH" }),
  },
};

export interface InterpretedPlan {
  understood: boolean;
  objective: string;
  summary: string;
  steps: { agent: string; action: string; description: string; capability: string; params: Record<string, unknown> }[];
  estimatedMs: number;
  confidence: number;
}
