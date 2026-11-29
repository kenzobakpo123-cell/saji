"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch("/api/auth/forgot-password", {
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
        <span className="eyebrow">Password</span>
        <h1>Lupa password?</h1>
        <p>Masukkan email akun. Kami kirim tautan untuk membuat password baru, berlaku satu jam.</p>
        {message ? <div className="form-message ok">{message}</div> : null}
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="email">Email</label>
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
              {busy ? "Mengirim…" : "Kirim tautan"}
            </button>
            <Link href="/masuk">Kembali ke masuk</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
