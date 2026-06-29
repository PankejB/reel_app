// Projects CRUD
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../_helpers";

export async function GET() {
  ensureProviders();
  return handle(async () => {
    const projects = await db.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: { brand: true, _count: { select: { media: true, decisions: true } } },
    });
    return projects;
  });
}

export async function POST(req: NextRequest) {
  ensureProviders();
  return handle(async () => {
    const body = await req.json();
    const { name, description, platform, brandId } = body;
    if (!name) return fail("Project name is required", 400) as unknown as never;
    const project = await db.project.create({
      data: {
        name,
        description,
        platform: platform ?? "REEL",
        brandId: brandId ?? null,
      },
      include: { brand: true },
    });
    return project;
  });
}
