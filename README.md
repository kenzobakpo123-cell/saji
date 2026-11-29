# Saji

**Buku resep yang enak dipakai di dapur.**

Saji adalah katalog resep Indonesia yang bisa dipakai sambil memasak: takaran mengikuti jumlah porsi, langkah bisa dijalani satu per satu lewat mode masak, dan bahan bisa dikirim ke daftar belanja tanpa perlu akun.

- **Live:** https://saji-resep.vercel.app
- **Kode:** https://github.com/kenzobakpo123-cell/saji
- **Status:** bisa dipakai publik, bebas diraih lewat PWA

## Kenapa dibuat

Resep di kebanyakan situs ditulis untuk dibaca dari awal sampai akhir. Di dapur, orang tidak punya waktu itu: tangan basah, api menyala, dan layar bisa mati. Saji menyederhanakan pengalaman itu dengan tiga kebiasaan:

1. **Ubah porsi, takaran mengikuti.** Gram, sendok, butir, dan pecahan disesuaikan otomatis.
2. **Satu langkah di layar.** Mode masak menyembunyikan langkah lain, menyediakan timer, dan bisa dikendalikan dengan tombol panah.
3. **Daftar belanja yang langsung pakai.** Bahan dikelompokkan berdasarkan bagian pasar, disimpan di browser, dan bisa disalin sebagai teks.

Isinya sengaja tidak banyak. Enam resep awal ditulis dengan gaya yang sama: ukuran masuk akal, langkah urut, dan ada catatan kecil dari pengalaman memasak. Pengunjung dengan akun bisa menambah resep sendiri.

## Yang bisa dilakukan

| Tanpa akun | Dengan akun |
| --- | --- |
| Melihat dan mencari resep | Menyimpan resep |
| Mengatur jumlah porsi | Menerbitkan resep |
| Mode masak + timer per langkah | Mengelola sesi perangkat |
| Daftar belanja di browser | Memasang 2FA (TOTP + kode cadangan) |
| Memasang aplikasi ke layar utama | Melihat riwayat aktivitas |

Akun memakai verifikasi email, reset password dengan tautan sekali pakai, rotasi refresh token dengan deteksi pemakaian ulang, pembatasan laju berbasis database, dan Arcjet untuk shield/validasi email.

## Tumpukan teknologi

- Next.js 16 (App Router), React 19, TypeScript
- Prisma 6 + MySQL
- Zod 4 untuk validasi
- jose, bcryptjs, dan TOTP buatan sendiri (RFC 6238) untuk sesi dan 2FA
- Resend untuk email (fallback ke konsol saat development)
- Arcjet untuk perlindungan dasar
- Vitest, ESLint, GitHub Actions
- Vercel + PWA (manifest, service worker, ikon)

Tidak ada Tailwind atau UI kit. Seluruh gaya visual ditulis manual di `app/globals.css`: kertas hangat, tinta hitam, terracotta, dan ilustrasi SVG yang digambar sendiri.

## Menjalankan locally

```bash
cp .env.example .env.local
# isi DATABASE_URL, JWT_SECRET, APP_URL, dan opsional ARCJET_KEY / RESEND_API_KEY
npm install
npm run db:migrate
npm run db:seed       # opsional: enam resep contoh
npm run dev
```

Buka http://localhost:3000. Seeded resep bisa dihapus kapan saja lewat `prisma/seed.cjs`.

### Variabel lingkungan

| Nama | Wajib | Catatan |
| --- | --- | --- |
| `DATABASE_URL` | ya | MySQL, database `saji` |
| `JWT_SECRET` | ya | Minimal 32 karakter; juga dipakai untuk enkripsi secret 2FA |
| `APP_URL` | ya di production | Harus HTTPS, dipakai untuk tautan email dan CSRF |
| `ARCJET_KEY` | tidak | Tanpa key, proteksi Arcjet dilewati |
| `RESEND_API_KEY` | tidak | Tanpa key, email dicetak di konsol |
| `EMAIL_FROM` | tidak | Default: `Saji <onboarding@resend.dev>` |

Lihat `.env.example` dan `.env.production.example`.

## Perintah

```bash
npm run dev          # pengembangan
npm run build        # build produksi
npm run start        # jalankan build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm test             # Vitest
npm run db:migrate   # prisma migrate deploy
npm run db:seed      # isi resep contoh
```

## Struktur

```text
app/
  api/               autentikasi, profil, resep, sesi, audit, health
  resep/             katalog dan halaman resep
  daftar-belanja/    penyimpanan lokal di browser
  akun/              profil, resep, sesi, keamanan
  kirim-resep/       editor resep
  masuk/ ...         alur akun
components/          komponen server/client, termasuk recipe-view dan shopping-store
lib/                 Prisma, sesi, keamanan, TOTP, email, query resep, matematika takaran
prisma/              schema, migrasi, seed
public/              ikon PWA, service worker, ilustrasi SVG
tests/               pengujian unit untuk logika dan keamanan
```

## Penempatan

Build command di Vercel: `npm run build:vercel`, yang menjalankan `prisma migrate deploy` lalu `next build`. Environment production memakai `APP_URL=https://saji-resep.vercel.app`. Pemeriksaan kesehatan tersedia di `/api/health`.

Dokumentasi tambahan ada di [`docs/SETUP.md`](docs/SETUP.md) dan [`docs/SECURITY-RUNBOOK.md`](docs/SECURITY-RUNBOOK.md).
