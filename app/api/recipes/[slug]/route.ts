import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";

type Context = { params: Promise<{ slug: string }> };

export async function DELETE(request: NextRequest, context: Context) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Belum login.", 401);

  const { slug } = await context.params;
  const result = await prisma.recipe.deleteMany({ where: { slug, authorId: viewer.id } });
  if (result.count === 0) return apiError("Resep tidak ditemukan.", 404);

  await audit("RECIPE_DELETE", { userId: viewer.id, request, detail: slug });
  return NextResponse.json({ ok: true });
}
