"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">Ada yang salah</span>
        <h1>Halaman ini belum siap.</h1>
        <p>Coba sekali lagi. Kalau masih begini, halaman lain tetap bisa dibuka.</p>
        <button type="button" className="button" onClick={reset}>
          Coba lagi
        </button>
      </div>
    </div>
  );
}
