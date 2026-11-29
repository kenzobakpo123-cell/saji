import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecipeView, type RecipeViewData } from "@/components/recipe-view";
import { getCurrentUser } from "@/lib/session";
import { prisma } from "@/lib/db";
import { recipeBySlug } from "@/lib/queries";

type Context = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Context): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await recipeBySlug(slug);
  if (!recipe) return { title: "Resep tidak ditemukan" };
  return {
    title: recipe.title,
    description: recipe.description.slice(0, 155),
    openGraph: { title: `${recipe.title} · Saji`, description: recipe.description.slice(0, 155) },
  };
}

export default async function RecipePage({ params }: Context) {
  const { slug } = await params;
  const recipe = await recipeBySlug(slug);
  if (!recipe) notFound();

  const user = await getCurrentUser();
  const saved = user
    ? Boolean(
        await prisma.savedRecipe.findUnique({
          where: { userId_recipeId: { userId: user.id, recipeId: recipe.id } },
          select: { userId: true },
        }),
      )
    : false;

  const view: RecipeViewData = {
    slug: recipe.slug,
    title: recipe.title,
    description: recipe.description,
    category: recipe.category,
    minutes: recipe.minutes,
    servings: recipe.servings,
    cover: recipe.cover,
    authorName: recipe.author?.name ?? null,
    ingredients: recipe.ingredients.map((item) => ({
      id: item.id,
      groupName: item.groupName,
      name: item.name,
      amount: item.amount,
      unit: item.unit,
      note: item.note,
      shoppingCategory: item.shoppingCategory,
    })),
    steps: recipe.steps.map((step) => ({
      id: step.id,
      body: step.body,
      tip: step.tip,
      timerSeconds: step.timerSeconds,
    })),
  };

  return <RecipeView recipe={view} savedInitially={saved} />;
}
