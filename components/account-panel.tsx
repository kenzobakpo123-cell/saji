"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/components/client-api";

type SessionInfo = {
  id: string;
  label: string;
  ip: string | null;
  createdAt: string;
  current: boolean;
};

type Props = {
  initialProfile: { name: string; email: string };
  security: { verified: boolean; twoFactor: boolean };
  currentSessionId: string;
  initialSessions: SessionInfo[];
  saved: Array<{ slug: string; title: string; category: string }>;
  mine: Array<{ slug: string; title: string; published: boolean }>;
  logs: Array<{ id: string; action: string; createdAt: string }>;
};

export function AccountPanel({ initialProfile, security, currentSessionId, initialSessions, saved, mine, logs }: Props) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [name, setName] = useState(initialProfile.name);
  const [sessions, setSessions] = useState<SessionInfo[]>(initialSessions);
  const [twoFactor, setTwoFactor] = useState(security.twoFactor);
  const [setup, setSetup] = useState<{ uri: string; secret: string; codes: string[] } | null>(null);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [ok, setOk] = useState(false);

  async function refreshSessions() {
    const response = await api<{ items?: SessionInfo[] }>("/api/sessions");
    setSessions(response.data.items ?? []);
  }

  async function act(url: string, body?: unknown, after?: () => void) {
    setMessage("");
    const response = await api<{ error?: string; message?: string }>(url, "POST", body);
    setOk(response.ok);
    setMessage(response.data.message ?? response.data.error ?? (response.ok ? "Berhasil." : "Gagal."));
    if (response.ok) after?.();
    return response.ok;
  }

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    const response = await api<{ error?: string }>("/api/profile", "PATCH", { name });
    setOk(response.ok);
    setMessage(response.ok ? "Nama diperbarui." : response.data.error ?? "Gagal.");
    if (response.ok) {
      setProfile((value) => ({ ...value, name }));
      router.refresh();
    }
  }

  async function startSetup() {
    const response = await api<{
      uri?: string;
      secret?: string;
      recoveryCodes?: string[];
      error?: string;
    }>("/api/auth/2fa/setup", "POST");
    if (response.ok && response.data.uri && response.data.secret && response.data.recoveryCodes) {
      setSetup({
        uri: response.data.uri,
        secret: response.data.secret,
        codes: response.data.recoveryCodes,
      });
      setMessage("");
    } else {
      setOk(false);
      setMessage(response.data.error ?? "Gagal membuat secret 2FA.");
    }
  }

  return (
    <>
      {message ? <div className={`form-message ${ok ? "ok" : "err"}`}>{message}</div> : null}

      <div className="account-grid">
        <section className="panel">
          <h2>Profil</h2>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>{profile.email}</p>
          <form onSubmit={saveProfile}>
            <div className="field">
              <label htmlFor="account-name">Nama</label>
              <input
                id="account-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                required
              />
            </div>
            <button type="submit" className="button" style={{ padding: "10px 16px" }}>
              Simpan nama
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Keamanan</h2>
          <ul className="panel-list">
            <li>
              <span>Email terverifikasi</span>
              <span>{security.verified ? "Ya" : "Belum"}</span>
            </li>
            <li>
              <span>Autentikasi dua langkah</span>
              <span>{twoFactor ? <span className="badge">Aktif</span> : "Nonaktif"}</span>
            </li>
          </ul>
          {!security.verified ? (
            <Link href="/verifikasi" className="button-secondary" style={{ display: "inline-block", marginTop: 16 }}>
              Kirim ulang verifikasi
            </Link>
          ) : null}
          {!twoFactor ? (
            <button
              type="button"
              className="button"
              style={{ marginTop: 18, padding: "10px 16px" }}
              onClick={() => void startSetup()}
            >
              Pasang authenticator
            </button>
          ) : (
            <div style={{ marginTop: 18 }}>
              <div className="field">
                <label htmlFor="disable-code">Kode authenticator</label>
                <input
                  id="disable-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                />
              </div>
              <div className="field">
                <label htmlFor="disable-password">Password</label>
                <input
                  id="disable-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </div>
              <button
                type="button"
                className="danger-button"
                onClick={() =>
                  void act("/api/auth/2fa/disable", { code, password }, () => {
                    setTwoFactor(false);
                    router.push("/masuk");
                    router.refresh();
                  })
                }
              >
                Lepaskan 2FA
              </button>
            </div>
          )}

          {setup ? (
            <div style={{ marginTop: 20, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
              <p style={{ fontSize: 13 }}>Pindai URI ini di aplikasi authenticator:</p>
              <code style={{ display: "block", overflowWrap: "anywhere", fontSize: 11 }}>
                {setup.uri}
              </code>
              <p style={{ fontSize: 13 }}>Atau masukkan secret manual:</p>
              <code style={{ display: "block", overflowWrap: "anywhere" }}>{setup.secret}</code>
              <p style={{ fontSize: 13 }}>Simpan kode cadangan ini di tempat aman:</p>
              <code style={{ display: "block", overflowWrap: "anywhere", lineHeight: 1.9 }}>
                {setup.codes.join("\n")}
              </code>
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="enable-code">Kode dari authenticator</label>
                <input
                  id="enable-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                />
              </div>
              <button
                type="button"
                className="button"
                style={{ padding: "10px 16px" }}
                onClick={() =>
                  void act("/api/auth/2fa/enable", { code }, () => {
                    setTwoFactor(true);
                    setSetup(null);
                  })
                }
              >
                Aktifkan 2FA
              </button>
            </div>
          ) : null}
        </section>

        <section className="panel">
          <h2>Resep tersimpan</h2>
          {saved.length ? (
            <ul className="panel-list">
              {saved.map((item) => (
                <li key={item.slug}>
                  <Link href={`/resep/${item.slug}`}>{item.title}</Link>
                  <span>{item.category}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: 13 }}>Belum ada resep disimpan.</p>
          )}
        </section>

        <section className="panel">
          <h2>Resep kamu</h2>
          {mine.length ? (
            <ul className="panel-list">
              {mine.map((item) => (
                <li key={item.slug}>
                  <Link href={`/resep/${item.slug}`}>{item.title}</Link>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={async () => {
                      const response = await api(`/api/recipes/${item.slug}`, "DELETE");
                      if (response.ok) {
                        router.refresh();
                        setMessage("Resep dihapus.");
                        setOk(true);
                      }
                    }}
                  >
                    Hapus
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: 13 }}>
              Belum pernah menerbitkan resep. <Link href="/kirim-resep" className="button-secondary">Kirim satu</Link>
            </p>
          )}
        </section>

        <section className="panel">
          <h2>Sesi aktif</h2>
          <ul className="panel-list">
            {sessions.map((item) => (
              <li key={item.id}>
                <span>
                  {item.label}
                  {item.id === currentSessionId ? " (ini)" : ""}
                </span>
                <span>
                  {item.ip ?? "-"}
                  {item.id !== currentSessionId ? (
                    <button
                      type="button"
                      className="text-button"
                      style={{ marginLeft: 8 }}
                      onClick={async () => {
                        await api(`/api/sessions/${item.id}`, "DELETE");
                        await refreshSessions();
                      }}
                    >
                      cabut
                    </button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="danger-button"
            style={{ marginTop: 16 }}
            onClick={async () => {
              const response = await api("/api/sessions", "DELETE");
              setOk(response.ok);
              setMessage(response.ok ? "Sesi lain dicabut." : "Gagal mencabut sesi.");
              await refreshSessions();
            }}
          >
            Cabut semua sesi lain
          </button>
        </section>

        <section className="panel">
          <h2>Aktivitas terakhir</h2>
          <ul className="panel-list">
            {logs.map((item) => (
              <li key={item.id}>
                <span>{item.action.replaceAll("_", " ").toLowerCase()}</span>
                <span>{new Date(item.createdAt).toLocaleString("id-ID")}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
