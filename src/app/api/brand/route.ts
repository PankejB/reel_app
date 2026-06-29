// Brand memory CRUD
import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ensureProviders, ok, fail, handle } from "../_helpers";

export async function GET() {
  ensureProviders();
  return handle(async () => {
    return await db.brandMemory.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { projects: true } } },
    });
  });
}

export async function POST(req: NextRequest) {
  ensureProviders();
  return handle(async () => {
    const body = await req.json();
    const { name, description, colors, fonts, toneOfVoice, ctaStyle, isDefault, logoUrl } = body;
    if (!name) throw new Error("Brand name is required");

    if (isDefault) {
      await db.brandMemory.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
    }

    const brand = await db.brandMemory.create({
      data: {
        name,
        description,
        colors: JSON.stringify(colors ?? []),
        fonts: JSON.stringify(fonts ?? []),
        toneOfVoice,
        ctaStyle,
        isDefault: isDefault ?? false,
        logoUrl,
      },
    });
    return brand;
  });
}
