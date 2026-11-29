# Setup Saji

## Lokal

1. Salin `.env.example` menjadi `.env.local`.
2. Isi `DATABASE_URL` dengan MySQL yang bisa diakses dari mesin kamu.
3. Buat `JWT_SECRET` minimal 32 karakter. Boleh pakai:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Jalankan `npm install`, lalu `npm run db:migrate`.
5. Jalankan `npm run db:seed` kalau ingin enam resep contoh.
6. Jalankan `npm run dev`.

Tanpa `RESEND_API_KEY`, email verifikasi dan reset hanya muncul di konsol terminal. Ini disengaja supaya alur bisa dicoba lokal tanpa layanan email.

## Database

Skema ada di `prisma/schema.prisma`. Migrasi pertama membuat tabel pengguna, sesi, token, resep, bahan, langkah, simpanan, rate limit, dan audit log.

```bash
npm run db:migrate:dev -- --name nama_perubahan
npm run db:status
```

Untuk mengubah data contoh, edit `prisma/seed.cjs` lalu jalankan ulang `npm run db:seed`. Seed memakai `upsert` sehingga aman dijalankan berulang.

## PWA

`public/sw.js` hanya menyimpan shell dan ilustrasi. Endpoint `/api/`, halaman `/akun`, dan halaman `/masuk` sengaja tidak pernah masuk cache. Ikon dihasilkan dengan:

```bash
node scripts/generate-icons.mjs
```

## Production

- Set `APP_URL` ke HTTPS canonical, misalnya `https://saji-resep.vercel.app`.
- Set `DATABASE_URL`, `JWT_SECRET`, `ARCJET_KEY`, `RESEND_API_KEY`, dan `EMAIL_FROM` di platform hosting.
- Build command: `npm run build:vercel`.
- Cek `/api/health` setelah deploy.

Semua environment divalidasi oleh `proxy.ts` saat production. Kalau ada yang salah, responsnya 503 dengan pesan umum—tidak ada detail secret yang bocor.

## Pengembangan resep

Resep baru masuk lewat `/kirim-resep` setelah akun terverifikasi. Payload divalidasi oleh `recipeSchema` di `lib/validation.ts`: minimal tiga bahan, dua langkah, dan kelompok belanja harus salah satu dari lima pilihan yang dikenal.

Takaran dihitung di `lib/recipe-math.ts`. Fungsinya murni dan diuji di `tests/recipe-math.test.ts`, termasuk pecahan umum seperti ¼, ⅓, ½, dan ¾.
