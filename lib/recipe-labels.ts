import type { RecipeCategory } from "@prisma/client";

export const categoryLabels: Record<RecipeCategory, string> = {
  UTAMA: "Makanan utama",
  LAUK: "Lauk",
  SAYUR: "Sayur",
  SAMBAL: "Sambal",
  MINUMAN: "Minuman",
};
