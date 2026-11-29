import type { RecipeCategory } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function featuredRecipes(limit = 3) {
  return prisma.recipe.findMany({
    where: { published: true },
    orderBy: { createdAt: "asc" },
    take: limit,
    select: {
      slug: true,
      title: true,
      description: true,
      category: true,
      minutes: true,
      servings: true,
      cover: true,
    },
  });
}

export type CatalogFilters = {
  q?: string;
  category?: string;
};

export async function searchRecipes(filters: CatalogFilters) {
  const categories: RecipeCategory[] = ["UTAMA", "LAUK", "SAYUR", "SAMBAL", "MINUMAN"];
  const category = categories.includes(filters.category as RecipeCategory)
    ? (filters.category as RecipeCategory)
    : undefined;

  return prisma.recipe.findMany({
    where: {
      published: true,
      ...(category ? { category } : {}),
      ...(filters.q
        ? {
            OR: [
              { title: { contains: filters.q } },
              { description: { contains: filters.q } },
              { ingredients: { some: { name: { contains: filters.q } } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "asc" },
    select: {
      slug: true,
      title: true,
      description: true,
      category: true,
      minutes: true,
      servings: true,
      cover: true,
    },
  });
}

export async function recipeBySlug(slug: string) {
  return prisma.recipe.findFirst({
    where: { slug, published: true },
    include: {
      ingredients: { orderBy: { position: "asc" } },
      steps: { orderBy: { position: "asc" } },
      author: { select: { name: true } },
    },
  });
}
