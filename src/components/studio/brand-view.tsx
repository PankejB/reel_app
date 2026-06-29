"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Palette, Plus, Check, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApp } from "@/stores/app-store";
import { api } from "@/lib/api-client";

const COLOR_SWATCHES = ["#10B981", "#F59E0B", "#EC4899", "#8B5CF6", "#06B6D4", "#EF4444", "#84CC16", "#F97316"];
const FONT_OPTIONS = ["Inter", "Geist", "Playfair Display", "Poppins", "Montserrat", "Roboto"];

export function BrandView() {
  const { brands, loadBrands, toast } = useApp();
  const [showForm, setShowForm] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [tone, setTone] = React.useState("");
  const [cta, setCta] = React.useState("");
  const [colors, setColors] = React.useState<string[]>([]);
  const [fonts, setFonts] = React.useState<string[]>([]);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    loadBrands();
  }, [loadBrands]);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.brand.create({
        name: name.trim(),
        description: description.trim() || undefined,
        toneOfVoice: tone.trim() || undefined,
        ctaStyle: cta.trim() || undefined,
        colors,
        fonts,
      });
      await loadBrands();
      toast({ title: "Brand memory saved", description: "Future projects inherit this identity.", variant: "success" });
      setName(""); setDescription(""); setTone(""); setCta(""); setColors([]); setFonts([]);
      setShowForm(false);
    } catch (e) {
      toast({ title: "Failed", description: e instanceof Error ? e.message : "", variant: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-vibe" />
            <h1 className="text-2xl font-bold text-foreground">Brand Memory</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            The system learns your brand identity and applies it to every project automatically.
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          New Brand
        </Button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 rounded-2xl border border-border bg-card p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Brand name">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Priya Boutique" className="input" />
            </Field>
            <Field label="Tone of voice">
              <input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="luxury, warm, aspirational" className="input" />
            </Field>
            <Field label="Description" full>
              <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this brand represent?" className="input" />
            </Field>
            <Field label="Default CTA">
              <input value={cta} onChange={(e) => setCta(e.target.value)} placeholder="Shop now · Link in bio" className="input" />
            </Field>
            <Field label="Brand colors">
              <div className="flex flex-wrap gap-1.5">
                {COLOR_SWATCHES.map((c) => {
                  const active = colors.includes(c);
                  return (
                    <button
                      key={c}
                      onClick={() => setColors(active ? colors.filter((x) => x !== c) : [...colors, c])}
                      className="flex h-7 w-7 items-center justify-center rounded-full border-2 transition-transform hover:scale-110"
                      style={{ backgroundColor: c, borderColor: active ? "white" : "transparent", boxShadow: active ? `0 0 0 2px ${c}` : "none" }}
                    >
                      {active && <Check className="h-3 w-3 text-white" />}
                    </button>
                  );
                })}
              </div>
            </Field>
            <Field label="Preferred fonts">
              <div className="flex flex-wrap gap-1.5">
                {FONT_OPTIONS.map((f) => {
                  const active = fonts.includes(f);
                  return (
                    <button
                      key={f}
                      onClick={() => setFonts(active ? fonts.filter((x) => x !== f) : [...fonts, f])}
                      className={`rounded-full border px-2.5 py-1 text-[11px] ${active ? "border-vibe bg-vibe/10 text-vibe" : "border-border text-muted-foreground"}`}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !name.trim()} className="gap-1.5">
              {saving ? "Saving…" : "Save Brand"}
            </Button>
          </div>
        </motion.div>
      )}

      <div className="mt-6 space-y-3">
        {brands.length === 0 && !showForm ? (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-muted-foreground/40" />
            <h3 className="mt-2 text-sm font-semibold text-foreground">No brand memories yet</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Create one to lock in your colors, fonts, and tone across every project.
            </p>
          </div>
        ) : (
          brands.map((b) => {
            const cols = JSON.parse(b.colors || "[]");
            const fnts = JSON.parse(b.fonts || "[]");
            return (
              <div key={b.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">{b.name}</h3>
                      {b.isDefault && <Badge className="bg-vibe/10 text-vibe">Default</Badge>}
                    </div>
                    {b.description && <p className="mt-0.5 text-xs text-muted-foreground">{b.description}</p>}
                  </div>
                  <span className="text-[10px] text-muted-foreground">{b._count?.projects ?? 0} projects</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  {cols.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">Colors:</span>
                      <div className="flex gap-1">
                        {cols.map((c: string, i: number) => (
                          <span key={i} className="h-4 w-4 rounded-full border border-border" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </div>
                  )}
                  {fnts.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">Fonts:</span>
                      <span className="text-foreground">{fnts.join(", ")}</span>
                    </div>
                  )}
                  {b.toneOfVoice && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">Tone:</span>
                      <span className="text-foreground">{b.toneOfVoice}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <style jsx>{`
        .input {
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid var(--border);
          background: var(--background);
          padding: 0.5rem 0.75rem;
          font-size: 0.875rem;
        }
        .input:focus {
          outline: none;
          border-color: var(--vibe);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}
