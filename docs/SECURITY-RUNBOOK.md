# Security runbook

## Prinsip

- Token disimpan sebagai hash SHA-256, bukan teks mentah.
- Refresh token diputar setiap pemakaian. Pemakaian ulang refresh lama mencabut sesi terkait.
- Cookie sesi memakai `httpOnly`, `secure` di production, dan `sameSite=lax`.
- Semua mutasi web wajib memiliki `Origin` yang sama dengan `APP_URL`.
- `APP_URL` hanya dibaca dari environment; tidak pernah dari header `Host` atau `X-Forwarded-Host`.
- Data pengguna tidak masuk service worker cache.
- Email verifikasi dan reset memakai token sekali pakai dengan kedaluwarsa.

## Rotasi rahasia

1. `JWT_SECRET`: rotasi akan mengganti kunci enkripsi secret 2FA. Disable 2FA sebelum rotasi, atau minta pengguna memasang ulang authenticator.
2. `DATABASE_URL`: buat user database baru, deploy environment baru, lalu cabut user lama.
3. `RESEND_API_KEY` dan `ARCJET_KEY`: bisa diganti tanpa mengganggu sesi aktif.

Setelah rotasi, jalankan `npm run build` dan cek `/api/health`.

## Insiden umum

| Gejala | Tindakan |
| --- | --- |
| Banyak `SESSION_REUSE` di audit | Cabut semua sesi, rotasi `JWT_SECRET`, minta semua pengguna login ulang |
| Email tidak terkirim | Cek `RESEND_API_KEY` dan `EMAIL_FROM`; fallback konsol hanya untuk development |
| Banyak 429 | Cek tabel `RateLimit`, lalu Arcjet dashboard; jangan menaikkan batas tanpa alasan |
| Halaman 503 di production | Cek `proxy.ts` dan kelima environment wajib |

## Audit log

`AuditLog` menyimpan aksi dengan `userId`, `detail` singkat, dan IP. Halaman akun menampilkan delapan entri terakhir untuk pemilik akun. Endpoint `/api/audit` mendukung cursor pagination untuk kebutuhan diagnosis.
