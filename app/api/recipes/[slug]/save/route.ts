import { NextRequest, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { prisma } from "@/lib/db";
import { validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";

type Context = { params: Promise<{ slug: string }> };

export async function POST(request: NextRequest, context: Context) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Masuk dulu untuk menyimpan resep.", 401);

  const { slug } = await context.params;
  const recipe = await prisma.recipe.findUnique({ where: { slug }, select: { id: true } });
  if (!recipe) return apiError("Resep tidak ditemukan.", 404);

  const existing = await prisma.savedRecipe.findUnique({
    where: { userId_recipeId: { userId: viewer.id, recipeId: recipe.id } },
  });
  if (existing) {
    await prisma.savedRecipe.delete({ where: { userId_recipeId: { userId: viewer.id, recipeId: recipe.id } } });
    return NextResponse.json({ ok: true, saved: false });
  }
  await prisma.savedRecipe.create({ data: { userId: viewer.id, recipeId: recipe.id } });
  return NextResponse.json({ ok: true, saved: true });
}
