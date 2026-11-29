import Image from "next/image";
import Link from "next/link";
import { categoryLabels } from "@/lib/recipe-labels";
import { formatMinutes } from "@/lib/format";

export type RecipeCardData = {
  slug: string;
  title: string;
  description: string;
  category: keyof typeof categoryLabels;
  minutes: number;
  servings: number;
  cover: string;
};

export function RecipeCard({ recipe }: { recipe: RecipeCardData }) {
  return (
    <Link href={`/resep/${recipe.slug}`} className="recipe-card">
      <div className="recipe-art">
        <Image src={`/illustrations/${recipe.cover}.svg`} alt="" width={400} height={300} loading="lazy" />
      </div>
      <div className="recipe-card-body">
        <div className="recipe-meta">
          <span className="category-tag">{categoryLabels[recipe.category]}</span>
          <span>{formatMinutes(recipe.minutes)}</span>
        </div>
        <h3 className="recipe-title">{recipe.title}</h3>
        <p>{recipe.description}</p>
        <span className="card-arrow" aria-hidden="true">↗</span>
      </div>
    </Link>
  );
}
