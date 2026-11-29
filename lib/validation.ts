import { z } from "zod";
import { isValidSlug } from "@/lib/slug";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama terlalu pendek").max(60, "Nama terlalu panjang"),
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(10, "Password minimal 10 karakter").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi").max(128),
});

export const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
});

export const resetSchema = z.object({
  token: z.string().min(10).max(200),
  password: z.string().min(10, "Password minimal 10 karakter").max(128),
  code: z.string().max(32).optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(60),
});

export const twoFactorSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Kode harus 6 angka"),
});

export const coverSchema = z.enum(["panci", "wajan", "mangkok", "ulekan", "teko", "papasan"]);

export const recipeSchema = z.object({
  title: z.string().trim().min(4, "Judul terlalu pendek").max(100),
  description: z.string().trim().min(20, "Ceritakan sedikit tentang resep ini").max(2000),
  category: z.enum(["UTAMA", "LAUK", "SAYUR", "SAMBAL", "MINUMAN"]),
  minutes: z.number().int().min(5).max(480),
  servings: z.number().int().min(1).max(24),
  cover: coverSchema,
  ingredients: z
    .array(
      z.object({
        groupName: z.string().trim().min(1).max(80),
        name: z.string().trim().min(1).max(120),
        amount: z.number().min(0).max(10000).nullable(),
        unit: z.string().trim().max(40).nullable(),
        note: z.string().trim().max(160).nullable(),
        shoppingCategory: z.enum([
          "Sayur & buah",
          "Protein",
          "Bumbu & rempah",
          "Bahan kering",
          "Lainnya",
        ]),
      }),
    )
    .min(3, "Minimal tiga bahan")
    .max(40),
  steps: z
    .array(
      z.object({
        body: z.string().trim().min(5).max(1200),
        tip: z.string().trim().max(500).nullable(),
        timerSeconds: z.number().int().min(30).max(7200).nullable(),
      }),
    )
    .min(2, "Minimal dua langkah")
    .max(30),
});

export function validateSlugInput(value: string) {
  return isValidSlug(value);
}

export type RecipeInput = z.infer<typeof recipeSchema>;
