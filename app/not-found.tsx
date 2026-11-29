import Link from "next/link";

export default function NotFound() {
  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">404</span>
        <h1>Halaman ini tidak ada di buku resep.</h1>
        <p>Mungkin tautannya salah, atau resepnya sudah dipindah.</p>
        <Link href="/resep" className="button">
          Lihat semua resep
        </Link>
      </div>
    </div>
  );
}
