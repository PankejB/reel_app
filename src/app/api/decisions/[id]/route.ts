// Revert a decision (mark REVERTED)
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../../_helpers";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    const updated = await db.aIDecision.update({
      where: { id },
      data: { status: "REVERTED" },
    });
    return updated;
  });
}
