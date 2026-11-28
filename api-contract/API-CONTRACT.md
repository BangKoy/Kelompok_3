# API Contract — Aplikasi Web E-Commerce Frozen Food & Snack (Kelompok 3)

**Versi Kontrak:** `1.0.0`  
**Tech Stack Acuan:** Next.js (App Router Route Handlers `app/api/**/route.ts`), Tailwind CSS, Prisma ORM, MySQL 8.0  
**Dokumen Pendamping:**
- Spesifikasi OpenAPI 3.1: [`openapi.yaml`](./openapi.yaml)
- Tipe TypeScript bersama: [`types.ts`](./types.ts)

Kontrak ini disusun dari seluruh artefak RPL Kelompok 3 ([`AGENT.md`](../AGENT.md), [`SRS v1.0`](../srs/SRS%20Aplikasi%20Web%20E-Commerce%20Frozen%20Food%20%26%20Snack.docx), [`REKAP-PROJECT-RPL.md`](../REKAP-PROJECT-RPL.md), [`diagram-class`](../diagram-class/README.md), [`diagram-sequence`](../diagram-sequence/README.md), [`diagram-object`](../diagram-object/README.md), [`diagram-deployment`](../diagram-deployment/README.md), dan [`diagram-usecase`](../diagram-usecase/README.md)) agar **3 anggota tim dapat bekerja paralel** di Frontend maupun Backend tanpa saling tunggu dan tanpa konflik struktur data.

---

## 1. Hasil Analisis Proyek

### 1.1 Ringkasan Sistem & Aktor
- **Lingkup:** Aplikasi web e-commerce **mobile-first** (lebar konten maksimum `420–480 px` dipusatkan saat dibuka di desktop) untuk pemesanan makanan frozen food dan snack.
- **Aktor (`Role`):**
  1. `CUSTOMER`: registrasi, login/logout, telusur/cari/detail katalog, kelola keranjang persisten di database, checkout dengan alamat pengiriman, dan lihat riwayat/detail pesanan pribadi.
  2. `ADMIN`: login/logout, lihat ringkasan dashboard, CRUD produk (termasuk upload gambar & soft-delete), lihat semua pesanan & majukan status pesanan satu arah, dan lihat daftar pelanggan beserta jumlah pesanannya.
- **Di luar ruang lingkup v1.0:** payment gateway (pembayaran dicatat di luar sistem/COD/transfer manual — `BR-6`), API kurir/ongkir, promo/voucher, dan multi-toko.

### 1.2 Domain Entity & Aturan Bisnis Kritis
Mengacu pada Class Diagram dan Object Diagram:
- **6 Entitas/Objek:** `User`, `Product`, `CartItem`, `Order`, `OrderItem`, dan value object `ShippingAddress` (`namaPenerima`, `alamatLengkap`, `telepon` tertanam di tabel `Order`).
- **2 Enum:** `Role` (`CUSTOMER`, `ADMIN`) dan `OrderStatus` (`PENDING`, `DIPROSES`, `DIKIRIM`, `SELESAI`).
- **Aturan Wajib:**
  - `AUTH-7`, `SEC-5`, `SEC-7`: Otorisasi dan kepemilikan data wajib dicek di server pada setiap endpoint. `passwordHash` tidak boleh pernah keluar di response (`CUS-3`).
  - `CHK-3`, `CHK-5`, `BR-5`: Saat checkout, `OrderItem` menyimpan snapshot `namaProduk` dan `hargaSatuan`; `Order.total` disimpan permanen agar perubahan harga produk di masa depan tidak mengubah pesanan lama.
  - `CHK-6`, `SAF-1`: Checkout berjalan dalam satu `prisma.$transaction` (validasi keranjang & stok -> buat `Order` + `OrderItem` -> kurangi stok -> kosongkan `CartItem`). Jika satu item stoknya kurang, seluruh transaksi gagal (`ROLLBACK`).
  - `BR-2`, `BR-3`, `TRX-3`, `TRX-4`: Status pesanan baru selalu `PENDING` dan hanya boleh maju satu arah `PENDING -> DIPROSES -> DIKIRIM -> SELESAI`.
  - `PRD-4`: Penghapusan produk yang sudah pernah masuk `OrderItem` memakai soft-delete (`deletedAt`).

### 1.3 Keputusan Final atas Butir TBD di SRS
Agar tidak ada perbedaan asumsi antar anggota tim saat ngoding paralel, seluruh TBD relevan pada Lampiran C SRS dikunci sebagai berikut:

| ID SRS | Butir | Keputusan Kontrak API |
|---|---|---|
| **TBD-1** (`CAT-1`) | Produk stok 0 di katalog publik | Produk stok `0` **tetap ditampilkan** dengan flag `tersedia: false` (UI menampilkan badge *Habis* & tombol beli nonaktif). Filter opsional `?inStock=true` disediakan jika ingin hanya yang tersedia. Produk soft-deleted (`deletedAt != null`) selalu disembunyikan dari publik. |
| **TBD-2** (`CAT-4`) | Pencarian / filter produk v1.0 | Mendukung pencarian `?q=` (nama produk, case-insensitive) dan filter `?inStock=true|false`. Kolom `kategori` tidak ditambahkan agar tetap 100% selaras dengan Class Diagram v1.0. |
| **TBD-3** (`CART-3`) | Mengurangi jumlah keranjang < 1 | Mengirim `qty: 0` pada `PATCH /api/cart/items/:itemId` **otomatis menghapus** item tersebut dan mengembalikan `deleted: true`. Nilai `qty < 0` ditolak `400 VALIDATION_ERROR`. |
| **TBD-4** (`DSH-1`) | Perhitungan total pendapatan dashboard | `GET /api/admin/dashboard` mengembalikan `totalPendapatan` (sum `total` pesanan `SELESAI`) **sekaligus** `totalNilaiSemuaPesanan` (sum `total` seluruh pesanan) dan `pesananPerStatus`. |
| **TBD-5** (`PRD-4`) | Hapus produk yang dirujuk pesanan | Mengikuti `SD-24`: `DELETE /api/admin/products/:id` melakukan `SOFT_DELETE` (`deletedAt = now()`) jika produk sudah dirujuk `OrderItem`, dan `HARD_DELETE` jika belum pernah dirujuk; `CartItem` terkait produk ikut dihapus. |
| **TBD-6** (`PRD-5`, `SI-4`, `OE-5`) | Ukuran & penyimpanan gambar produk | Upload via `multipart/form-data`, tipe `image/jpeg`, `image/png`, `image/webp`, ukuran maks **2 MB** (`2 * 1024 * 1024` bytes), disimpan ke `public/uploads/products/` dan disimpan di `Product.imageUrl` sebagai `/uploads/products/<filename>`. |
| **TBD-7** (`CO-5`) | Bahasa antarmuka & pesan | **Bahasa Indonesia** untuk seluruh pesan sukses maupun pesan error API. |

---

## 2. Konvensi Global API

### 2.1 Base URL & Route Structure
- Base URL lokal: `http://localhost:3000`
- Seluruh endpoint berada di bawah prefix `/api/**` (Next.js App Router Route Handlers: `src/app/api/**/route.ts` atau `app/api/**/route.ts`).

### 2.2 Autentikasi & Keamanan Sesi
- Mekanisme: **Session cookie HTTP-only** bernama `session` (`HttpOnly; SameSite=Lax; Path=/`; tambah `Secure` saat `NODE_ENV === "production"`).
- Browser/klien otomatis mengirim cookie pada setiap request same-origin (`credentials: "include"` jika dipanggil dari client component).
- Jika cookie tidak ada/tidak valid pada endpoint terproteksi -> `401 UNAUTHORIZED`.
- Jika role user tidak sesuai (mis. `CUSTOMER` mengakses `/api/admin/*` atau `ADMIN` mengakses `/api/cart*`) -> `403 FORBIDDEN`.
- Akun `ADMIN` dibuat via `prisma/seed.ts` (bukan lewat `/api/auth/register` — `AUTH-10`).

### 2.3 Format Envelope Response

**Sukses (`200` / `201`):**
```json
{
  "success": true,
  "message": "Pesan ringkas Bahasa Indonesia",
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```
> Field `meta` hanya disertakan pada endpoint daftar berpaginasi.

**Error (`4xx` / `5xx`):**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data masukan tidak valid",
    "details": {
      "email": ["Format email tidak valid"]
    }
  }
}
```
> Field `details` opsional, dipakai untuk error validasi per-field (`UI-5`) atau metadata tambahan (`availableStock`, `allowedNextStatus`).

### 2.4 Daftar Error Code Standar

| HTTP Status | `error.code` | Kapan Digunakan |
|---|---|---|
| `400` | `VALIDATION_ERROR` | Input body/query/form tidak valid |
| `400` | `EMPTY_CART` | Checkout saat keranjang kosong |
| `401` | `UNAUTHORIZED` | Belum login, sesi invalid, atau kredensial login salah |
| `403` | `FORBIDDEN` | Role tidak berhak mengakses endpoint |
| `404` | `NOT_FOUND` | Resource tidak ada (atau order/cart milik user lain) |
| `409` | `CONFLICT` | Email sudah terdaftar saat registrasi |
| `409` | `INSUFFICIENT_STOCK` | Qty keranjang atau checkout melebihi stok |
| `413` | `FILE_TOO_LARGE` | File gambar produk > 2 MB |
| `415` | `INVALID_FILE_TYPE` | Format gambar bukan JPG/PNG/WebP |
| `422` | `INVALID_STATUS_TRANSITION` | Perubahan status pesanan melompat atau mundur |
| `500` | `INTERNAL_ERROR` | Kesalahan tak terduga di server |

### 2.5 Konvensi Tipe Data & Referensi Skema Prisma
- **Harga & Total:** Bilangan bulat (`Int`) dalam IDR tanpa desimal (contoh: `25000`). Formatting `Rp 25.000` dilakukan di Frontend (`OR-2`).
- **Timestamp:** String ISO-8601 UTC (`"2026-10-20T09:15:00.000Z"`).
- **Referensi Skema Prisma Minimum (Track 1 wajib membuat sesuai nama kolom ini):**
  - `User`: `id`, `nama`, `email` (`@unique`), `passwordHash`, `role` (`Role @default(CUSTOMER)`), `createdAt`
  - `Product`: `id`, `nama`, `deskripsi`, `harga` (`Int`), `stok` (`Int`), `imageUrl`, `deletedAt` (`DateTime?`), `createdAt`, `updatedAt`
  - `CartItem`: `id`, `userId`, `productId`, `qty` (`Int`), `createdAt`, `@@unique([userId, productId])`
  - `Order`: `id`, `userId`, `namaPenerima`, `alamatLengkap`, `telepon`, `total` (`Int`), `status` (`OrderStatus @default(PENDING)`), `createdAt`, `updatedAt`
  - `OrderItem`: `id`, `orderId`, `productId`, `namaProduk`, `hargaSatuan` (`Int`), `qty` (`Int`)

---

## 3. Matriks Traceability (22 Endpoint ↔ 29 Sequence Diagram)

| No | Endpoint | Aktor | Sequence Diagram | Kebutuhan SRS |
|---|---|---|---|---|
| 1 | `POST /api/auth/register` | Publik | SD-01 | AUTH-1 s.d. AUTH-4 |
| 2 | `POST /api/auth/login` | Publik | SD-02 | AUTH-5 s.d. AUTH-8 |
| 3 | `POST /api/auth/logout` | User Login | SD-03 | AUTH-9 |
| 4 | `GET /api/auth/me` | User Login | SD-02 (guard sesi) | AUTH-6 s.d. AUTH-8 |
| 5 | `GET /api/products` | Publik | SD-04, SD-06 | CAT-1, CAT-2, CAT-4, CAT-5 |
| 6 | `GET /api/products/:id` | Publik | SD-05 | CAT-3, CAT-5 |
| 7 | `GET /api/cart` | Customer | SD-08 | CART-6, CART-7 |
| 8 | `POST /api/cart/items` | Customer | SD-07 | CART-1, CART-2, CART-5, CART-7 |
| 9 | `PATCH /api/cart/items/:itemId` | Customer | SD-09 | CART-3, CART-5, SEC-7 |
| 10 | `DELETE /api/cart/items/:itemId` | Customer | SD-10 | CART-4, SEC-7 |
| 11 | `POST /api/orders` | Customer | SD-11, SD-12, SD-13 | CHK-1 s.d. CHK-8, SAF-1 |
| 12 | `GET /api/orders` | Customer | SD-14 | ORD-1, ORD-2, ORD-4 |
| 13 | `GET /api/orders/:id` | Customer | SD-15 | ORD-3, ORD-4, SEC-7 |
| 14 | `GET /api/admin/dashboard` | Admin | SD-16, SD-17, SD-18, SD-19, SD-20 | DSH-1 s.d. DSH-5 |
| 15 | `GET /api/admin/products` | Admin | SD-21 | PRD-2, PRD-6 |
| 16 | `POST /api/admin/products` | Admin | SD-22 | PRD-1, PRD-5, PRD-6, SEC-6 |
| 17 | `PATCH /api/admin/products/:id` | Admin | SD-23 | PRD-3, PRD-5, PRD-6, SEC-6 |
| 18 | `DELETE /api/admin/products/:id` | Admin | SD-24 | PRD-4, PRD-6, SAF-2 |
| 19 | `GET /api/admin/orders` | Admin | SD-25 | TRX-1, TRX-6 |
| 20 | `GET /api/admin/orders/:id` | Admin | SD-26 | TRX-2, TRX-6 |
| 21 | `PATCH /api/admin/orders/:id/status` | Admin | SD-27 | TRX-3 s.d. TRX-6, BR-3 |
| 22 | `GET /api/admin/customers` | Admin | SD-28, SD-29 | CUS-1 s.d. CUS-4 |

---

## 4. Spesifikasi Detail Endpoint

### 4.1 Autentikasi

#### 1. `POST /api/auth/register` (SD-01)
- **Akses:** Publik. `role` selalu dipaksa `CUSTOMER` oleh server (`AUTH-10`).
- **Request Body (`application/json`):**
  - `nama` (string, wajib, min 1 karakter)
  - `email` (string, wajib, format email valid, dinormalisasi lowercase)
  - `password` (string, wajib, min 8 karakter)
- **Response `201 Created`:** Set-Cookie `session` + body:
  ```json
  {
    "success": true,
    "message": "Registrasi berhasil",
    "data": {
      "user": {
        "id": "USR-001",
        "nama": "Rani",
        "email": "rani@mail.com",
        "role": "CUSTOMER",
        "createdAt": "2026-10-20T08:00:00.000Z"
      }
    }
  }
  ```
- **Error:** `400 VALIDATION_ERROR`, `409 CONFLICT` (`"Email sudah terdaftar"`).

#### 2. `POST /api/auth/login` (SD-02)
- **Akses:** Publik (`CUSTOMER` & `ADMIN`).
- **Request Body (`application/json`):** `{ "email": "...", "password": "..." }`
- **Response `200 OK`:** Set-Cookie `session` + body:
  ```json
  {
    "success": true,
    "message": "Login berhasil",
    "data": {
      "user": {
        "id": "USR-001",
        "nama": "Rani",
        "email": "rani@mail.com",
        "role": "CUSTOMER",
        "createdAt": "2026-10-20T08:00:00.000Z"
      },
      "redirectTo": "/"
    }
  }
  ```
  > Untuk `ADMIN`, `redirectTo` bernilai `"/admin"`.
- **Error:** `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` (`"Email atau kata sandi salah"` — pesan generik sesuai `AUTH-5` stimulus 5).

#### 3. `POST /api/auth/logout` (SD-03)
- **Akses:** Publik / User Login. Menghapus cookie `session` (`Max-Age=0`).
- **Response `200 OK`:**
  ```json
  { "success": true, "message": "Logout berhasil", "data": null }
  ```

#### 4. `GET /api/auth/me`
- **Akses:** User Login (`CUSTOMER` / `ADMIN`).
- **Response `200 OK`:** `{ "success": true, "message": "Sesi aktif", "data": { "user": { ... } } }`
- **Error:** `401 UNAUTHORIZED`.

---

### 4.2 Katalog Produk Publik

#### 5. `GET /api/products` (SD-04, SD-06)
- **Akses:** Publik (tanpa login — `CAT-5`). Hanya mengembalikan produk dengan `deletedAt === null`.
- **Query Params:**
  - `q` (opsional): pencarian nama produk (substring, case-insensitive)
  - `inStock` (opsional, boolean): jika `true`, hanya produk dengan `stok > 0`
  - `page` (default `1`), `limit` (default `20`, max `50`)
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Daftar produk berhasil diambil",
    "data": [
      {
        "id": "PRD-001",
        "nama": "Nugget Ayam",
        "deskripsi": "Nugget ayam renyah kemasan 500g siap goreng.",
        "harga": 25000,
        "stok": 18,
        "imageUrl": "/uploads/products/nugget-ayam.jpg",
        "tersedia": true,
        "createdAt": "2026-10-01T08:00:00.000Z",
        "updatedAt": "2026-10-20T08:00:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
  ```

#### 6. `GET /api/products/:id` (SD-05)
- **Akses:** Publik. Mengembalikan `404 NOT_FOUND` jika produk tidak ditemukan atau sudah `soft-delete` (`deletedAt !== null`).
- **Response `200 OK`:** `data` berisi `ProductDTO`.

---

### 4.3 Keranjang Belanja

#### 7. `GET /api/cart` (SD-08)
- **Akses:** `CUSTOMER`.
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Keranjang berhasil diambil",
    "data": {
      "items": [
        {
          "id": "CI-001",
          "productId": "PRD-001",
          "qty": 2,
          "subtotal": 50000,
          "createdAt": "2026-10-20T09:00:00.000Z",
          "product": {
            "id": "PRD-001",
            "nama": "Nugget Ayam",
            "harga": 25000,
            "stok": 18,
            "imageUrl": "/uploads/products/nugget-ayam.jpg",
            "tersedia": true
          }
        }
      ],
      "totalItems": 1,
      "totalQty": 2,
      "totalHarga": 50000
    }
  }
  ```

#### 8. `POST /api/cart/items` (SD-07)
- **Akses:** `CUSTOMER`.
- **Request Body:** `{ "productId": "PRD-001", "qty": 2 }` (`qty` default `1`, minimal `1`).
- **Logika Server:**
  - Cek produk aktif (`deletedAt === null`), jika tidak ada -> `404 NOT_FOUND`.
  - Hitung `newQty = existingCartItemQty + qty`. Jika `newQty > product.stok` -> `409 INSUFFICIENT_STOCK` dengan `details: { productId, requestedQty: newQty, availableStock: product.stok }`.
  - Upsert `CartItem` (`201 Created` jika baris baru, `200 OK` jika akumulasi).
- **Response:** `data` berisi `{ item: CartItemDTO, cart: { totalItems, totalQty, totalHarga } }`.

#### 9. `PATCH /api/cart/items/:itemId` (SD-09)
- **Akses:** `CUSTOMER` (wajib pemilik `CartItem` — jika milik user lain kembalikan `404 NOT_FOUND`).
- **Request Body:** `{ "qty": 3 }` (`qty` integer `>= 0`).
- **Logika Server:**
  - Jika `qty === 0`: hapus item dari database, kembalikan `200 OK` dengan `deleted: true, item: null`.
  - Jika `qty > product.stok`: kembalikan `409 INSUFFICIENT_STOCK`.
  - Selain itu update `qty` dan kembalikan `200 OK` dengan `deleted: false, item: CartItemDTO`.

#### 10. `DELETE /api/cart/items/:itemId` (SD-10)
- **Akses:** `CUSTOMER` (wajib pemilik `CartItem`).
- **Response `200 OK`:** `data` berisi `{ deletedItemId, cart: { totalItems, totalQty, totalHarga } }`.

---

### 4.4 Checkout & Riwayat Pesanan

#### 11. `POST /api/orders` (SD-11, SD-12, SD-13)
- **Akses:** `CUSTOMER`.
- **Request Body (`application/json`):**
  ```json
  {
    "alamat": {
      "namaPenerima": "Rani",
      "alamatLengkap": "Jl. Melati No. 12, Bandung",
      "telepon": "081234567890"
    }
  }
  ```
- **Logika Transaksional (`prisma.$transaction`):**
  1. Validasi `alamat` (`namaPenerima` wajib, `alamatLengkap` min 5 karakter, `telepon` min 8 karakter).
  2. Ambil seluruh `CartItem` milik user login beserta `Product`. Jika kosong -> `400 EMPTY_CART`.
  3. Untuk setiap item: pastikan produk tidak `deletedAt != null` dan lakukan pengurangan stok kondisional (`updateMany` dengan `where: { id, deletedAt: null, stok: { gte: item.qty } }`). Jika ada satu pun yang gagal -> rollback dan lempar `409 INSUFFICIENT_STOCK`.
  4. Hitung `total = sum(product.harga * item.qty)` dan buat `Order` (`status: "PENDING"`) beserta `OrderItem` (`namaProduk: product.nama`, `hargaSatuan: product.harga`, `qty: item.qty`).
  5. Hapus seluruh `CartItem` milik user login.
- **Response `201 Created`:** `data` berisi `OrderDTO` lengkap (untuk halaman konfirmasi pesanan — `CHK-8`).

#### 12. `GET /api/orders` (SD-14)
- **Akses:** `CUSTOMER` (hanya pesanan milik sendiri, urut `createdAt DESC`).
- **Query Params:** `status` (opsional `OrderStatus`), `page` (default `1`), `limit` (default `20`).
- **Response `200 OK`:** Array `OrderSummaryDTO` (`id`, `userId`, `total`, `status`, `itemCount`, `createdAt`, `updatedAt`) + `meta`.

#### 13. `GET /api/orders/:id` (SD-15)
- **Akses:** `CUSTOMER`. Wajib filter `where: { id, userId: session.userId }`; jika milik user lain -> `404 NOT_FOUND` (`ORD-4`, `SEC-7`).
- **Response `200 OK`:** `OrderDTO` lengkap (`alamat`, `items`, `total`, `status`).

---

### 4.5 Dashboard Admin

#### 14. `GET /api/admin/dashboard` (SD-16, SD-17, SD-18, SD-19, SD-20)
- **Akses:** `ADMIN`.
- **Query Params:** `recentLimit` (default `5`, max `10`).
- **Response `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Ringkasan dashboard berhasil diambil",
    "data": {
      "totalPendapatan": 350000,
      "totalNilaiSemuaPesanan": 525000,
      "totalPesanan": 8,
      "totalPelanggan": 5,
      "pesananPerStatus": {
        "PENDING": 2,
        "DIPROSES": 1,
        "DIKIRIM": 1,
        "SELESAI": 4
      },
      "pesananTerbaru": []
    }
  }
  ```

---

### 4.6 Manajemen Produk Admin

#### 15. `GET /api/admin/products` (SD-21)
- **Akses:** `ADMIN`. Menampilkan semua produk termasuk yang `stok === 0`.
- **Query Params:** `q` (opsional), `includeDeleted` (boolean, default `false`), `page` (default `1`), `limit` (default `20`).
- **Response `200 OK`:** Array `AdminProductDTO` + `meta`.

#### 16. `POST /api/admin/products` (SD-22)
- **Akses:** `ADMIN`.
- **Request Body (`multipart/form-data`):**
  - `nama` (string, wajib)
  - `deskripsi` (string, opsional default `""`)
  - `harga` (integer `>= 0`, wajib)
  - `stok` (integer `>= 0`, wajib)
  - `image` (File, wajib — tipe `image/jpeg`, `image/png`, `image/webp`, maks `2 MB`)
- **Response `201 Created`:** `AdminProductDTO`.
- **Error:** `400 VALIDATION_ERROR`, `413 FILE_TOO_LARGE`, `415 INVALID_FILE_TYPE`.

#### 17. `PATCH /api/admin/products/:id` (SD-23)
- **Akses:** `ADMIN`.
- **Request Body:** `multipart/form-data` (jika ada field `image`) atau `application/json` (jika hanya ubah field teks/angka). Semua field opsional (`nama`, `deskripsi`, `harga`, `stok`, `image`).
- **Response `200 OK`:** `AdminProductDTO`.
- **Error:** `400`, `404`, `413`, `415`.

#### 18. `DELETE /api/admin/products/:id` (SD-24)
- **Akses:** `ADMIN`.
- **Logika Server:**
  1. Cek produk ada (dan belum soft-deleted); jika tidak -> `404 NOT_FOUND`.
  2. Hapus `CartItem` yang merujuk `productId` ini.
  3. Hitung jumlah `OrderItem` yang merujuk `productId` ini:
     - Jika `> 0`: update `deletedAt = new Date()`, kembalikan `deleteType: "SOFT_DELETE"`.
     - Jika `=== 0`: hapus baris `Product` permanen, kembalikan `deleteType: "HARD_DELETE"`, `deletedAt: null`.
- **Response `200 OK`:** `{ id, deleteType, deletedAt }`.

---

### 4.7 Manajemen Transaksi Admin

#### 19. `GET /api/admin/orders` (SD-25)
- **Akses:** `ADMIN`. Urut `createdAt DESC`.
- **Query Params:** `status` (opsional `OrderStatus`), `q` (cari ID pesanan, nama/email pelanggan), `page` (default `1`), `limit` (default `20`).
- **Response `200 OK`:** Array `AdminOrderSummaryDTO` (memuat `customer: { id, nama, email }`, `nextAllowedStatus`, `itemCount`) + `meta`.

#### 20. `GET /api/admin/orders/:id` (SD-26)
- **Akses:** `ADMIN`.
- **Response `200 OK`:** `AdminOrderDetailDTO` (`customer`, `alamat`, `items`, `total`, `status`, `nextAllowedStatus`).

#### 21. `PATCH /api/admin/orders/:id/status` (SD-27)
- **Akses:** `ADMIN`.
- **Request Body (`application/json`):** `{ "status": "DIPROSES" }`
- **Validasi Transisi (`ORDER_STATUS_FLOW`):**
  - `PENDING -> DIPROSES` (valid)
  - `DIPROSES -> DIKIRIM` (valid)
  - `DIKIRIM -> SELESAI` (valid)
  - Selain itu -> `422 INVALID_STATUS_TRANSITION` beserta `details: { currentStatus, requestedStatus, allowedNextStatus }`.
- **Response `200 OK`:** `AdminOrderDetailDTO` terbaru dengan `updatedAt` diperbarui (`TRX-5`).

---

### 4.8 Manajemen Pelanggan Admin

#### 22. `GET /api/admin/customers` (SD-28, SD-29)
- **Akses:** `ADMIN`. Hanya user dengan `role === "CUSTOMER"`. `passwordHash` tidak pernah disertakan (`CUS-3`).
- **Query Params:** `q` (cari nama/email), `page` (default `1`), `limit` (default `20`).
- **Response `200 OK`:** Array `AdminCustomerDTO` (`id`, `nama`, `email`, `role`, `jumlahPesanan`, `createdAt`) + `meta`.

---

## 5. Panduan Kerja Paralel Tim Kelompok 3 (3 Anggota)

### 5.1 Pembagian Track Paralel (Full-Stack per Fitur atau Split FE/BE)

| Track | Penanggung Jawab (Contoh) | Ruang Lingkup API & Halaman | Dependensi |
|---|---|---|---|
| **Track 1 — Pondasi, Auth & Katalog** | Anggota 1 | `prisma/schema.prisma`, `prisma/seed.ts`, helper session/response/error (`src/lib/*`), 6 endpoint Auth + Katalog (`/api/auth/*`, `/api/products*`), halaman Login, Register, Katalog, Detail Produk | Dikerjakan hari ke-1 (pondasi `schema.prisma` + `types.ts`) |
| **Track 2 — Keranjang, Checkout & Pesanan Saya** | Anggota 2 | 7 endpoint (`/api/cart*`, `/api/orders*`), halaman Keranjang, Checkout (Alamat), Konfirmasi Pesanan, Riwayat & Detail Pesanan | Hanya butuh `schema.prisma` & `getSession()` (bisa langsung mulai pakai `types.ts` & mock) |
| **Track 3 — Back-Office Admin** | Anggota 3 | 9 endpoint (`/api/admin/dashboard`, `/api/admin/products*`, `/api/admin/orders*`, `/api/admin/customers`), upload file `public/uploads/products/`, halaman Dashboard, Manajemen Produk, Manajemen Transaksi, Daftar Pelanggan | Hanya butuh `schema.prisma` & `requireRole("ADMIN")` |

### 5.2 Cara Frontend & Backend Jalan Bersamaan Tanpa Saling Tunggu
1. **Import tipe dari satu sumber:** Salin atau re-export [`api-contract/types.ts`](./types.ts) ke `src/types/api.ts`. Baik pembuat Route Handler maupun pembuat komponen UI mengimpor tipe Request/Response dari file yang sama.
2. **Jalankan Mock Server dari `openapi.yaml` (opsional untuk FE):**
   ```bash
   npx @stoplight/prism-cli mock api-contract/openapi.yaml -p 4010
   ```
   Frontend bisa memanggil `http://localhost:4010/api/...` dengan response valid sesuai contoh di `openapi.yaml` sebelum Route Handler selesai.
3. **Import ke Postman / Insomnia / Scalar / Swagger:** Impor langsung file [`openapi.yaml`](./openapi.yaml) agar seluruh anggota tim bisa menguji endpoint dengan payload seragam.

### 5.3 Aturan Git & Integrasi
- **Branch per track:** `feat/track-1-auth-catalog`, `feat/track-2-cart-checkout`, `feat/track-3-admin`.
- **Urutan merge:** Track 1 (khususnya `prisma/schema.prisma`, `src/lib/auth.ts`, `src/lib/api-response.ts`) di-merge ke `main` paling awal agar Track 2 & 3 dapat `git rebase main` dan langsung mengintegrasikan handler asli.
- **Jangan mengubah nama field, enum, atau format envelope** tanpa menyepakati pembaruan di `api-contract/openapi.yaml` dan `api-contract/types.ts` terlebih dahulu.
