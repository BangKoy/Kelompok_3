# FrostBite & Snack — Starter Project (`web/`)

Starter project **Next.js App Router + Tailwind CSS + Prisma ORM + MySQL 8.0** untuk pengembangan paralel **Kelompok 3**.

## Rujukan Wajib Sebelum Mulai Ngoding
- Alur kerja Git tim: [`../CONTRIBUTING.md`](../CONTRIBUTING.md) *(wajib `git pull origin main` lalu buat branch fitur sebelum mulai)*
- Kontrak API & tipe bersama: [`../api-contract/API-CONTRACT.md`](../api-contract/API-CONTRACT.md) & [`src/types/api.ts`](./src/types/api.ts)
- PRD Storefront Customer (Track 1 & 2): [`../prd/PRD-ECOMMERCE-CUSTOMER.md`](../prd/PRD-ECOMMERCE-CUSTOMER.md)
- PRD CMS Admin (Track 3): [`../prd/PRD-CMS-ADMIN.md`](../prd/PRD-CMS-ADMIN.md)
- Desain UI/UX Figma: [`../Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg)
- Sumber dan lisensi foto ilustrasi produk demo: [`public/images/products/credits.txt`](./public/images/products/credits.txt)

---

## Setup Lokal (1 Menit)

1. Masuk ke folder `web/` dan pasang dependensi:
   ```bash
   cd web
   npm install
   ```
2. Salin `.env.example` menjadi `.env` dan sesuaikan kredensial MySQL lokal Anda:
   ```bash
   cp .env.example .env
   ```
3. Generate Prisma Client, sinkronkan skema ke MySQL, dan jalankan seeding akun & produk contoh:
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```
4. Jalankan server pengembangan:
   ```bash
    npm run dev
   ```
    Buka `http://localhost:3000` (Storefront) atau `http://localhost:3000/admin/login` (Login Admin). Jika Turbopack gagal memuat SWC native, gunakan `npm run dev -- --webpack`. Cek `GET http://localhost:3000/api/health` untuk memastikan API berjalan.

## Backend CMS Admin

Masuk ke `/admin/login` dengan kredensial seed (`ADMIN_SEED_EMAIL` dan `ADMIN_SEED_PASSWORD`). Di dashboard, gunakan navigasi bawah untuk menguji produk, pesanan, dan pelanggan. Untuk membuat pesanan uji, buka storefront di jendela privat agar sesi Admin tidak tertimpa, lalu login sebagai pelanggan demo (`rani@mail.com` / `rahasia123`) atau daftar akun baru dan checkout.

Untuk pengujian API, gunakan `POST /api/auth/login` untuk memperoleh cookie `session` sebelum memanggil `/api/admin/*`. Kontrak tersedia di [OpenAPI](../api-contract/openapi.yaml).

- Fallback seed **development saja**: `admin@frostbite.local` / `admin12345`. Di produksi, jalankan seed dengan `NODE_ENV=production`, `ADMIN_SEED_EMAIL`, dan `ADMIN_SEED_PASSWORD` yang unik; customer dan produk demo tidak dibuat.
- Upload lokal tersimpan di `public/uploads/products/`. Di deployment Nginx, petakan URL `/uploads/products/` ke direktori persisten yang sama dengan `UPLOAD_DIR`; beri izin tulis pada proses Next.js dan akses baca pada Nginx. Atur `client_max_body_size 3m` untuk endpoint upload produk agar multipart 2 MiB beserta overhead diterima, serta nonaktifkan eksekusi skrip di direktori upload.
- Smoke test (gunakan server dan database **uji**, karena tes membuat customer, produk, dan pesanan): dari `web/`, jalankan `node --env-file=.env scripts/smoke-admin.mjs`. `ADMIN_TEST_URL` opsional, default `http://localhost:3000`.

---

## Mode Paralel Frontend dengan Mock Server (Opsional)
Jika tim Frontend ingin mengerjakan UI sebelum API Route selesai dibuat Backend:
1. Jalankan Prism mock server dari root repositori:
   ```bash
   npx @stoplight/prism-cli mock api-contract/openapi.yaml -p 4010
   ```
2. Atur `NEXT_PUBLIC_API_BASE_URL="http://localhost:4010"` di `web/.env`, lalu gunakan helper [`apiFetch`](./src/lib/api-client.ts).

## Serah terima dan deployment

- Uji lokal terhadap build Webpack: smoke test API lulus, termasuk 5 penambahan item serentak dengan stok 4 (empat berhasil, satu ditolak). Pada 500 produk aktif dan 50 permintaan serentak setelah pemanasan, respons terlama katalog HTML 190 ms, API 114 ms; satu checkout normal 12 ms. Angka ini khusus mesin pengujian. Untuk mengulang: `node --env-file=.env scripts/load-catalog.mjs` pada server lokal dan database `*_test` yang sama.
- [CI UAT](../.github/workflows/uat.yml) menjalankan lint, build, smoke test, uji beban, dan simulasi pemulihan backup pada Node 20/MySQL 8.0. Periksa hasil CI pada commit yang akan dirilis.
- Target Linux: pasang dependensi (`npm ci`), siapkan skema MySQL sebelum deploy, generate Prisma Client, build (`npm run build -- --webpack`), lalu jalankan `npm start -- --hostname 127.0.0.1` dengan process manager. Gunakan akun DB aplikasi khusus, secret acak, dan `UPLOAD_DIR=/var/lib/frostbite/uploads/products`. Jangan gunakan database uji sebagai database toko.
- Salin [contoh Nginx](deploy/nginx.conf.example), sesuaikan domain/sertifikat, cek `nginx -t`, lalu uji login HTTPS dan upload gambar setelah restart. Simpan file upload di volume persisten.
- Jadwalkan backup harian `mysqldump --single-transaction --no-tablespaces` dan arsip direktori upload dalam satu jendela tanpa penulisan. Simpan terenkripsi di luar host, batasi izin, serta uji pemulihan ke database dan direktori terpisah sebelum memakai backup untuk pemulihan produksi.
- Persetujuan akhir tim: bandingkan layar 01–12 dengan Figma pada 360 px dan desktop; catat penyimpangan yang diterima pada PR. Persetujuan desain, sertifikat/domain toko, dan jadwal backup produksi dikonfirmasi oleh pengelola deployment.
