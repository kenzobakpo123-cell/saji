"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  clearCheckedItems,
  removeShoppingItem,
  SHOPPING_STORAGE_KEY,
  toggleShoppingItem,
} from "@/components/shopping-store";
import { formatShoppingList, groupShoppingItems, type ShoppingItem } from "@/lib/shopping";

function subscribe(callback: () => void) {
  window.addEventListener("saji-shopping-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("saji-shopping-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot() {
  return window.localStorage.getItem(SHOPPING_STORAGE_KEY) ?? "[]";
}

export default function ShoppingPage() {
  const [copied, setCopied] = useState(false);
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => "[]");
  const items = useMemo<ShoppingItem[]>(() => {
    try {
      const parsed = JSON.parse(raw) as ShoppingItem[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, [raw]);

  const groups = groupShoppingItems(items);
  const checked = items.filter((item) => item.checked).length;

  async function copyList() {
    try {
      await navigator.clipboard.writeText(formatShoppingList(items));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="shell shopping-page">
      <span className="eyebrow">Disimpan di perangkat ini</span>
      <h1>Daftar belanja.</h1>
      <p className="shopping-note">
        Bahan masuk sini kalau kamu menekan “Tambah ke daftar belanja” di halaman resep.
        Tidak perlu akun, dan daftar ini tidak dikirim ke server.
      </p>

      <div className="shopping-layout" style={{ marginTop: 20 }}>
        <div>
          {items.length === 0 ? (
            <div className="empty-state">
              <h2>Daftarnya masih kosong.</h2>
              <p>Pilih resep dulu, lalu tambahkan bahannya ke sini.</p>
              <Link href="/resep" className="button-secondary">
                Lihat resep →
              </Link>
            </div>
          ) : (
            groups.map(([group, groupItems]) => (
              <section className="shopping-group" key={group}>
                <h2>{group}</h2>
                {groupItems.map((item) => (
                  <div className={`shopping-item${item.checked ? " checked" : ""}`} key={item.id}>
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => toggleShoppingItem(item.id)}
                      id={`item-${item.id}`}
                    />
                    <label htmlFor={`item-${item.id}`} style={{ flex: 1 }}>
                      {item.label}
                    </label>
                    <button
                      type="button"
                      className="text-button"
                      aria-label={`Hapus ${item.label}`}
                      onClick={() => removeShoppingItem(item.id)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </section>
            ))
          )}
        </div>

        <aside className="shopping-sidebar">
          <h2>Ringkasan</h2>
          <p>
            {items.length} bahan · {checked} sudah dicentang
          </p>
          <button type="button" className="button" disabled={!items.length} onClick={copyList}>
            {copied ? "Tersalin ✓" : "Salin daftar"}
          </button>
          <button
            type="button"
            className="button-secondary"
            disabled={!checked}
            style={{ marginTop: 14, display: "block" }}
            onClick={clearCheckedItems}
          >
            Hapus yang sudah dicentang
          </button>
          <p style={{ fontSize: 12, marginTop: 22 }}>
            Bisa dicetak langsung dari browser. Daftar tidak hilang saat menutup halaman,
            kecuali kamu menghapus data browser.
          </p>
        </aside>
      </div>
    </div>
  );
}
