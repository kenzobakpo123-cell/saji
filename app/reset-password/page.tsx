"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("saji-location-change", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("saji-location-change", callback);
  };
}

function getSnapshot() {
  return window.location.search;
}

export default function ResetPasswordPage() {
  const router = useRouter();
  const search = useSyncExternalStore(subscribe, getSnapshot, () => "");
  const token = useMemo(() => new URLSearchParams(search).get("token") ?? "", [search]);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const current = new URL(window.location.href);
    if (!current.searchParams.has("token")) return;
    current.searchParams.delete("token");
    window.history.replaceState({}, "", current.pathname + current.search);
    window.dispatchEvent(new Event("saji-location-change"));
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password, ...(code ? { code } : {}) }),
    });
    const data = (await response.json()) as { error?: string };
    setOk(response.ok);
    setMessage(data.error ?? (response.ok ? "Password berubah. Semua sesi lain dicabut." : "Gagal."));
    if (response.ok) window.setTimeout(() => router.push("/masuk"), 1600);
    setBusy(false);
  }

  return (
    <div className="form-page">
      <div className="form-card">
        <span className="eyebrow">Password baru</span>
        <h1>Atur ulang password.</h1>
        <p>Minimal 10 karakter, mengandung huruf dan angka. Tautan hanya bisa dipakai sekali.</p>
        {message ? <div className={`form-message ${ok ? "ok" : "err"}`}>{message}</div> : null}
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="password">Password baru</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={10}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="code">Kode 2FA (kalau dipakai)</label>
            <input
              id="code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              inputMode="numeric"
              placeholder="Kosongkan kalau tidak pakai 2FA"
            />
          </div>
          <div className="form-footer">
            <button type="submit" className="button" disabled={busy || !token}>
              {busy ? "Menyimpan…" : "Simpan password"}
            </button>
            <Link href="/masuk">Kembali ke masuk</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
