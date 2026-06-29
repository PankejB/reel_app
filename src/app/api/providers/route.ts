// Providers — lists the registry + installable catalog.
import { ensureProviders, ok } from "../_helpers";
import { registry } from "@/lib/providers/registry";
import {
  builtInProviders,
  installableProviders,
} from "@/lib/providers";
import { CAPABILITIES, capabilityLabels } from "@/lib/providers/types";

export async function GET() {
  ensureProviders();
  const capabilities = CAPABILITIES.map((cap) => {
    const registered = registry.list(cap).map((p) => ({
      slug: p.slug,
      isDefault: p.isDefault,
      enabled: p.enabled,
    }));
    return {
      capability: cap,
      label: capabilityLabels[cap],
      providers: registered,
      available: registered.some((p) => p.enabled),
    };
  });
  return ok({
    capabilities,
    builtIn: builtInProviders,
    installable: installableProviders,
  });
}
