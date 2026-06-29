"use client";

import { AppShell } from "@/components/studio/app-shell";
import { HomeView } from "@/components/studio/home-view";
import { ProjectView } from "@/components/studio/project-view";
import { BrandView } from "@/components/studio/brand-view";
import { ProvidersView } from "@/components/studio/providers-view";
import { useApp } from "@/stores/app-store";

export default function Home() {
  const { view } = useApp();
  return (
    <AppShell>
      {view.kind === "home" && <HomeView />}
      {view.kind === "project" && <ProjectView projectId={view.projectId} />}
      {view.kind === "brand" && <BrandView />}
      {view.kind === "providers" && <ProvidersView />}
    </AppShell>
  );
}
