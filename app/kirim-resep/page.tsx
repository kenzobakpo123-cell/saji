import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RecipeForm } from "@/components/recipe-form";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Kirim resep",
  description: "Bagikan resep andalan kamu ke Saji.",
};

export default async function SubmitRecipePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/masuk");
  if (!user.emailVerifiedAt) redirect("/verifikasi");
  return <RecipeForm />;
}
