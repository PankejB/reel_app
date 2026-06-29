// Delete a media asset.
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../../_helpers";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    await db.mediaAsset.delete({ where: { id } });
    return { id };
  });
}
