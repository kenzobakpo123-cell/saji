import { describe, expect, it } from "vitest";
import { recipeSchema, registerSchema, resetSchema } from "@/lib/validation";

const validRecipe = {
  title: "Nasi goreng kecap",
  description: "Andalan saat nasi sisa masih banyak dan perlu beres dalam sepuluh menit.",
  category: "UTAMA",
  minutes: 20,
  servings: 2,
  cover: "wajan",
  ingredients: [
    { groupName: "Utama", name: "nasi", amount: 400, unit: "gram", note: null, shoppingCategory: "Bahan kering" },
    { groupName: "Utama", name: "telur", amount: 2, unit: "butir", note: null, shoppingCategory: "Protein" },
    { groupName: "Bumbu", name: "bawang putih", amount: 2, unit: "siung", note: null, shoppingCategory: "Bumbu & rempah" },
  ],
  steps: [
    { body: "Iris tipis semua bumbu yang sudah disiapkan.", tip: null, timerSeconds: null },
    { body: "Tumis bumbu sampai wangi, lalu masukkan nasi dan aduk merata.", tip: null, timerSeconds: 120 },
  ],
};

describe("validasi input", () => {
  it("menerima resep yang lengkap", () => {
    expect(recipeSchema.safeParse(validRecipe).success).toBe(true);
  });

  it("menolak resep dengan bahan atau langkah kurang", () => {
    expect(recipeSchema.safeParse({ ...validRecipe, ingredients: validRecipe.ingredients.slice(0, 2) }).success).toBe(false);
    expect(recipeSchema.safeParse({ ...validRecipe, steps: validRecipe.steps.slice(0, 1) }).success).toBe(false);
    expect(recipeSchema.safeParse({ ...validRecipe, cover: "gelas" }).success).toBe(false);
  });

  it("mengizinkan kode 2FA opsional saat reset password", () => {
    expect(resetSchema.safeParse({ token: "token-panjang", password: "dapur12345" }).success).toBe(true);
    expect(resetSchema.safeParse({ token: "token-panjang", password: "dapur12345", code: "123456" }).success).toBe(true);
  });

  it("menolak email dan password pendek saat daftar", () => {
    expect(registerSchema.safeParse({ name: "Aku", email: "bukan-email", password: "pendek" }).success).toBe(false);
    expect(registerSchema.safeParse({ name: "Aku", email: "aku@example.com", password: "dapur12345" }).success).toBe(true);
  });
});
