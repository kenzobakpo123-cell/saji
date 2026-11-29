import { NextRequest, NextResponse } from "next/server";
import { apiError, readJson } from "@/lib/api";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/slug";
import { clientIp, rateLimit, validOrigin } from "@/lib/security";
import { getCurrentUser } from "@/lib/session";
import { recipeSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  if (!validOrigin(request)) return apiError("Origin tidak sah", 403);
  const viewer = await getCurrentUser();
  if (!viewer) return apiError("Belum login.", 401);
  if (!viewer.emailVerifiedAt) return apiError("Verifikasi email dulu, ya.", 403);

  const limited = await rateLimit(`recipe:${viewer.id}`, 10, 60 * 60 * 1000);
  const ipLimited = await rateLimit(`recipe-ip:${clientIp(request)}`, 20, 60 * 60 * 1000);
  if (!limited.allowed || !ipLimited.allowed) return apiError("Terlalu banyak resep. Coba lagi nanti.", 429);

  const parsed = await readJson(request, recipeSchema);
  if (!parsed.ok) return apiError(parsed.message, 400);

  const input = parsed.data;
  const base = slugify(input.title);
  let slug = base;
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const exists = await prisma.recipe.findUnique({ where: { slug }, select: { id: true } });
    if (!exists) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const recipe = await prisma.recipe.create({
    data: {
      slug,
      title: input.title,
      description: input.description,
      category: input.category,
      minutes: input.minutes,
      servings: input.servings,
      cover: input.cover,
      authorId: viewer.id,
      ingredients: {
        create: input.ingredients.map((item, position) => ({ ...item, position })),
      },
      steps: {
        create: input.steps.map((step, position) => ({ ...step, position })),
      },
    },
  });

  await audit("RECIPE_CREATE", { userId: viewer.id, request, detail: slug });
  return NextResponse.json({ ok: true, slug: recipe.slug }, { status: 201 });
}
