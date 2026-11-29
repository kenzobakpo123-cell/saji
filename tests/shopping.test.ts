import { describe, expect, it } from "vitest";
import {
  formatShoppingList,
  groupShoppingItems,
  normalizeCategory,
  SHOPPING_GROUPS,
  type ShoppingItem,
} from "@/lib/shopping";

const item = (id: string, category: string, checked = false): ShoppingItem => ({
  id,
  label: id,
  category: normalizeCategory(category),
  checked,
});

describe("daftar belanja", () => {
  it("mengelompokkan sesuai urutan pasar", () => {
    const items = [item("ayam", "Protein"), item("cabai", "Sayur & buah"), item("garam", "Bumbu & rempah")];
    const groups = groupShoppingItems(items);
    expect(groups.map(([name]) => name)).toEqual(["Sayur & buah", "Protein", "Bumbu & rempah"]);
  });

  it("mengembalikan Lainnya untuk kategori asing", () => {
    expect(normalizeCategory("unknown")).toBe("Lainnya");
    expect(SHOPPING_GROUPS).toHaveLength(5);
  });

  it("membuat teks daftar yang bisa disalin", () => {
    const text = formatShoppingList([
      item("cabai", "Sayur & buah", true),
      item("garam", "Bumbu & rempah"),
    ]);
    expect(text).toContain("Daftar belanja — Saji");
    expect(text).toContain("[x] cabai");
    expect(text).toContain("[ ] garam");
  });
});
