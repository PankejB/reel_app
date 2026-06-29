// Dismiss / apply a suggestion
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../../_helpers";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    const body = await req.json();
    const updated = await db.suggestion.update({
      where: { id },
      data: { status: body.status ?? "DISMISSED" },
    });
    return updated;
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    await db.suggestion.update({
      where: { id },
      data: { status: "DISMISSED" },
    });
    return { id };
  });
}
