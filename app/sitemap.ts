import type { MetadataRoute } from "next";
import { appUrl } from "@/lib/env";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = appUrl();
  const recipes = await prisma.recipe.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { createdAt: "asc" },
  });

  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/resep`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tentang`, changeFrequency: "monthly", priority: 0.4 },
    ...recipes.map((recipe) => ({
      url: `${base}/resep/${recipe.slug}`,
      lastModified: recipe.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
