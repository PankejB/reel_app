// Single project: GET, PATCH, DELETE
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../../_helpers";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    const project = await db.project.findUnique({
      where: { id },
      include: {
        brand: true,
        media: { orderBy: { createdAt: "desc" } },
        decisions: { orderBy: { createdAt: "desc" }, take: 50 },
        suggestions: { where: { status: "ACTIVE" }, orderBy: { createdAt: "desc" } },
        exports: { orderBy: { createdAt: "desc" } },
      },
    });
    if (!project) throw new Error("Project not found");
    return project;
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  ensureProviders();
  return handle(async () => {
    const { id } = await params;
    const body = await req.json();
    const updated = await db.project.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        platform: body.platform,
        brandId: body.brandId,
        status: body.status,
        thumbnailUrl: body.thumbnailUrl,
      },
      include: { brand: true },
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
    await db.project.delete({ where: { id } });
    return { id };
  });
}
