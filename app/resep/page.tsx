import type { Metadata } from "next";
import Link from "next/link";
import { RecipeCard } from "@/components/recipe-card";
import { searchRecipes } from "@/lib/queries";
import { categoryLabels } from "@/lib/recipe-labels";

export const metadata: Metadata = {
  title: "Semua resep",
  description: "Cari resep rumah berdasarkan bahan atau jenis masakan.",
};

type SearchParams = Promise<{ q?: string; kategori?: string }>;

const categories = Object.entries(categoryLabels);

export default async function CatalogPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 80) : "";
  const recipes = await searchRecipes({ q, category: params.kategori });

  return (
    <div className="shell catalog-head">
      <span className="eyebrow">Daftar resep</span>
      <h1>Cari yang enak, bukan yang ribet.</h1>
      <p>
        Semua resep di sini sudah pernah dimasak di dapur rumah. Cari berdasarkan judul,
        deskripsi, atau bahan yang sedang kamu punya.
      </p>

      <div className="catalog-tools" style={{ marginTop: 34 }}>
        <nav className="filters" aria-label="Filter kategori">
          <Link href="/resep" className={`filter-link${!params.kategori ? " active" : ""}`}>
            Semua
          </Link>
          {categories.map(([value, label]) => (
            <Link
              key={value}
              href={`/resep?kategori=${value}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={`filter-link${params.kategori === value ? " active" : ""}`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <form className="search-form" action="/resep" method="get">
          {params.kategori ? (
            <input type="hidden" name="kategori" value={params.kategori} />
          ) : null}
          <input
            className="search-input"
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Cari bahan atau resep…"
            aria-label="Cari resep"
          />
          <button className="search-button" type="submit" aria-label="Cari">
            ↵
          </button>
        </form>
      </div>

      <p style={{ color: "var(--muted)", fontSize: 13, margin: "0 0 18px" }}>
        {recipes.length} resep ditemukan{q ? ` untuk “${q}”` : ""}.
      </p>

      {recipes.length ? (
        <div className="recipe-grid">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.slug} recipe={recipe} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h2>Belum ada resepnya.</h2>
          <p>Coba kata kunci lain, atau lihat semua resep yang tersedia.</p>
          <Link href="/resep" className="button-secondary">
            Hapus filter
          </Link>
        </div>
      )}
    </div>
  );
}
