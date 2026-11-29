import type { ShoppingCategory, ShoppingItem } from "@/lib/shopping";

export const SHOPPING_STORAGE_KEY = "saji-shopping-v1";

export function loadShopping(): ShoppingItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SHOPPING_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ShoppingItem[];
    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is ShoppingItem =>
            typeof item.id === "string" &&
            typeof item.label === "string" &&
            typeof item.checked === "boolean" &&
            typeof item.category === "string",
        )
      : [];
  } catch {
    return [];
  }
}

function persist(items: ShoppingItem[]) {
  window.localStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(items));
}

export function saveShopping(items: ShoppingItem[]) {
  persist(items);
}

export function addRecipeItems(
  slug: string,
  entries: Array<{ label: string; category: ShoppingCategory }>,
): number {
  const current = loadShopping().filter((item) => !item.id.startsWith(`${slug}:`));
  const next: ShoppingItem[] = [
    ...current,
    ...entries.map((entry, index) => ({
      id: `${slug}:${index}`,
      label: entry.label,
      category: entry.category,
      checked: false,
    })),
  ];
  persist(next);
  window.dispatchEvent(new Event("saji-shopping-change"));
  return entries.length;
}

export function removeRecipeItems(slug: string) {
  persist(loadShopping().filter((item) => !item.id.startsWith(`${slug}:`)));
  window.dispatchEvent(new Event("saji-shopping-change"));
}

export function hasRecipeItems(slug: string): boolean {
  return loadShopping().some((item) => item.id.startsWith(`${slug}:`));
}

export function toggleShoppingItem(id: string) {
  const next = loadShopping().map((item) =>
    item.id === id ? { ...item, checked: !item.checked } : item,
  );
  persist(next);
  window.dispatchEvent(new Event("saji-shopping-change"));
  return next;
}

export function removeShoppingItem(id: string) {
  const next = loadShopping().filter((item) => item.id !== id);
  persist(next);
  window.dispatchEvent(new Event("saji-shopping-change"));
  return next;
}

export function clearCheckedItems() {
  const next = loadShopping().filter((item) => !item.checked);
  persist(next);
  window.dispatchEvent(new Event("saji-shopping-change"));
  return next;
}
