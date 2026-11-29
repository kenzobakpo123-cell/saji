export const SHOPPING_GROUPS = [
  "Sayur & buah",
  "Protein",
  "Bumbu & rempah",
  "Bahan kering",
  "Lainnya",
] as const;

export type ShoppingCategory = (typeof SHOPPING_GROUPS)[number];

export type ShoppingItem = {
  id: string;
  label: string;
  category: ShoppingCategory;
  checked: boolean;
};

export function normalizeCategory(value: string | null | undefined): ShoppingCategory {
  return SHOPPING_GROUPS.includes(value as ShoppingCategory)
    ? (value as ShoppingCategory)
    : "Lainnya";
}

export function groupShoppingItems(items: ShoppingItem[]): Array<[ShoppingCategory, ShoppingItem[]]> {
  return SHOPPING_GROUPS.map(
    (group): [ShoppingCategory, ShoppingItem[]] => [
      group,
      items.filter((item) => item.category === group),
    ],
  ).filter(([, groupItems]) => groupItems.length > 0);
}

export function formatShoppingList(items: ShoppingItem[]): string {
  const lines = ["Daftar belanja — Saji", ""];
  for (const [group, groupItems] of groupShoppingItems(items)) {
    lines.push(group);
    for (const item of groupItems) lines.push(`${item.checked ? "[x]" : "[ ]"} ${item.label}`);
    lines.push("");
  }
  return lines.join("\n").trim();
}
