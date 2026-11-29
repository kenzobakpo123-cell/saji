"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Mode = "masuk" | "daftar";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("masuk");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [challenge, setChallenge] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage("");
    setChallenge("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (challenge) {
        const response = await fetch("/api/auth/2fa/verify-login", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ challenge, code }),
        });
        const data = (await response.json()) as { error?: string };
        if (!response.ok) {
          setMessage(data.error ?? "Kode tidak valid.");
          return;
        }
        router.push("/akun");
        router.refresh();
        return;
      }

      const url = mode === "daftar" ? "/api/auth/register" : "/api/auth/login";
      const response = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mode === "daftar" ? { name, email, password } : { email, password }),
      });
      const data = (await response.json()) as {
        error?: string;
        message?: string;
        twoFactorRequired?: boolean;
        challenge?: string;
        unverified?: boolean;
      };
      setOk(response.ok);
      setMessage(
        data.error ??
          data.message ??
          (response.ok ? "Berhasil. Cek email kamu untuk verifikasi." : "Gagal. Coba lagi."),
      );
      if (data.twoFactorRequired && data.challenge) setChallenge(data.challenge);
      if (response.ok && mode === "masuk" && !data.twoFactorRequired) {
        router.push("/akun");
        router.refresh();
      }
    } catch {
      setMessage("Koneksi terputus. Coba lagi sebentar.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">Akun Saji</span>
        <h1>{challenge ? "Satu langkah lagi." : mode === "masuk" ? "Selamat datang kembali." : "Mulai simpan resep."}</h1>
        <p>
          {challenge
            ? "Masukkan kode enam angka dari aplikasi authenticator kamu."
            : mode === "masuk"
              ? "Masuk untuk menyimpan resep dan mengatur akun."
              : "Akun dipakai untuk menyimpan resep, bukan untuk memasak."}
        </p>

        {!challenge ? (
          <div className="mode-switch">
            <button
              type="button"
              className={mode === "masuk" ? "active" : ""}
              onClick={() => switchMode("masuk")}
            >
              Masuk
            </button>
            <button
              type="button"
              className={mode === "daftar" ? "active" : ""}
              onClick={() => switchMode("daftar")}
            >
              Daftar
            </button>
          </div>
        ) : null}

        {message ? <div className={`form-message ${ok ? "ok" : "err"}`}>{message}</div> : null}

        <form onSubmit={submit}>
          {challenge ? (
            <div className="field">
              <label htmlFor="code">Kode authenticator</label>
              <input
                id="code"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder="000000"
                required
              />
              <small>Bisa juga pakai salah satu kode cadangan.</small>
            </div>
          ) : (
            <>
              {mode === "daftar" ? (
                <div className="field">
                  <label htmlFor="name">Nama</label>
                  <input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    required
                    minLength={2}
                  />
                </div>
              ) : null}
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete={mode === "daftar" ? "new-password" : "current-password"}
                  required
                  minLength={mode === "daftar" ? 10 : 1}
                />
                {mode === "daftar" ? <small>Minimal 10 karakter, ada huruf dan angka.</small> : null}
              </div>
            </>
          )}

          <div className="form-footer">
            <button type="submit" className="button" disabled={busy}>
              {busy ? "Tunggu…" : challenge ? "Verifikasi" : mode === "masuk" ? "Masuk" : "Daftar"}
            </button>
            {challenge ? (
              <button
                type="button"
                className="button-secondary"
                onClick={() => {
                  setChallenge("");
                  setCode("");
                  setMessage("");
                }}
              >
                Kembali
              </button>
            ) : (
              <Link href="/lupa-password">Lupa password?</Link>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
