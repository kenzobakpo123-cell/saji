"use client";

import { useState } from "react";
import Link from "next/link";

export default function VerifyPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function resend(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { message?: string; error?: string };
    setMessage(data.message ?? data.error ?? "Coba lagi nanti.");
    setBusy(false);
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">Verifikasi email</span>
        <h1>Cek kotak masuk kamu.</h1>
        <p>
          Tautan verifikasi dikirim setelah mendaftar. Kalau belum sampai, minta tautan baru
          di sini. Berlaku 24 jam.
        </p>
        {message ? <div className="form-message ok">{message}</div> : null}
        <form onSubmit={resend}>
          <div className="field">
            <label htmlFor="email">Email yang dipakai saat daftar</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="form-footer">
            <button type="submit" className="button" disabled={busy}>
              {busy ? "Mengirim…" : "Kirim ulang tautan"}
            </button>
            <Link href="/masuk">Kembali ke masuk</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
