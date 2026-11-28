# FrostBite & Snack — Starter Project (`web/`)

Starter project **Next.js App Router + Tailwind CSS + Prisma ORM + MySQL 8.0** untuk pengembangan paralel **Kelompok 3**.

## Rujukan Wajib Sebelum Mulai Ngoding
- Alur kerja Git tim: [`../CONTRIBUTING.md`](../CONTRIBUTING.md) *(wajib `git pull origin main` lalu buat branch fitur sebelum mulai)*
- Kontrak API & tipe bersama: [`../api-contract/API-CONTRACT.md`](../api-contract/API-CONTRACT.md) & [`src/types/api.ts`](./src/types/api.ts)
- PRD Storefront Customer (Track 1 & 2): [`../prd/PRD-ECOMMERCE-CUSTOMER.md`](../prd/PRD-ECOMMERCE-CUSTOMER.md)
- PRD CMS Admin (Track 3): [`../prd/PRD-CMS-ADMIN.md`](../prd/PRD-CMS-ADMIN.md)
- Desain UI/UX Figma: [`../Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg)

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
   Buka `http://localhost:3000` (Storefront) atau `http://localhost:3000/admin/login` (Login Admin). Cek `GET http://localhost:3000/api/health` untuk memastikan API berjalan.

---

## Mode Paralel Frontend dengan Mock Server (Opsional)
Jika tim Frontend ingin mengerjakan UI sebelum API Route selesai dibuat Backend:
1. Jalankan Prism mock server dari root repositori:
   ```bash
   npx @stoplight/prism-cli mock api-contract/openapi.yaml -p 4010
   ```
2. Atur `NEXT_PUBLIC_API_BASE_URL="http://localhost:4010"` di `web/.env`, lalu gunakan helper [`apiFetch`](./src/lib/api-client.ts).
