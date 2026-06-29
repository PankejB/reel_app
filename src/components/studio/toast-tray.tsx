"use client";

import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useApp } from "@/stores/app-store";

export function ToastTray() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const Icon =
            t.variant === "success" ? CheckCircle2 : t.variant === "error" ? AlertCircle : Info;
          const color =
            t.variant === "success"
              ? "text-emerald-500"
              : t.variant === "error"
                ? "text-red-500"
                : "text-vibe";
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl border border-border bg-card p-3 shadow-lg"
            >
              <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", color)} />
              <div className="flex-1">
                <div className="text-sm font-semibold text-foreground">{t.title}</div>
                {t.description && (
                  <div className="mt-0.5 text-xs text-muted-foreground">{t.description}</div>
                )}
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
