// Shared API helpers — provider bootstrap + response wrappers.
import { NextResponse } from "next/server";
import { bootstrapProviders } from "@/lib/providers";

let bootstrapped = false;
export function ensureProviders() {
  if (!bootstrapped) {
    bootstrapProviders();
    bootstrapped = true;
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { ok: false, error: { message, details } },
    { status },
  );
}

export function handle<T>(
  fn: () => Promise<T>,
): Promise<Response> {
  return fn()
    .then((data) => ok(data))
    .catch((err: unknown) => {
      const message = err instanceof Error ? err.message : "Unknown error";
      const status = message.includes("not found") ? 404 : 500;
      console.error("[API error]", err);
      return fail(message, status);
    });
}
