"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body style={{ background: "#f7f3ea", color: "#211e1a", fontFamily: "Georgia, serif", display: "grid", placeItems: "center", minHeight: "100vh", margin: 0 }}>
        <main style={{ textAlign: "center", padding: 24 }}>
          <p style={{ letterSpacing: ".2em", fontSize: 12 }}>SAJI</p>
          <h1 style={{ fontWeight: 400 }}>Saji sedang terganggu.</h1>
          <p style={{ fontFamily: "system-ui, sans-serif", color: "#766f64" }}>Coba muat ulang halaman.</p>
          <button type="button" onClick={reset} style={{ background: "#211e1a", color: "#f7f3ea", border: 0, padding: "12px 20px", fontFamily: "system-ui, sans-serif" }}>
            Coba lagi
          </button>
        </main>
      </body>
    </html>
  );
}
