# PRD — Website E-Commerce Frozen Food & Snack (Storefront Pelanggan)

**Versi Dokumen:** `1.0.0`  
**Target Pembaca:** AI Agentic Coding & Tim Pengembang Kelompok 3 (Track 1 & Track 2)  
**Cakupan Peran:** Pelanggan (`CUSTOMER`) & Pengunjung Publik  
**Cakupan Endpoint:** 13 Endpoint (`/api/auth/*`, `/api/products*`, `/api/cart*`, `/api/orders*`)  
**Cakupan Sequence Diagram:** `SD-01` s.d. `SD-15`

---

## 1. Metadata & Konteks Eksekusi AI Agent

Dokumen ini adalah spesifikasi deterministik untuk membangun **Storefront Website E-Commerce Frozen Food & Snack**. Seluruh aturan UI, rute halaman, skema database, validasi, dan perilaku endpoint dikunci agar AI coding agent dapat langsung menghasilkan kode tanpa menebak-nebak.

### 1.1 Sumber Kebenaran Tunggal (Single Source of Truth)
| Artefak | Lokasi | Peran Acuan |
|---|---|---|
| Prompt & Stack | [`AGENT.md`](../AGENT.md) | Stack Next.js App Router, Tailwind CSS, Prisma, MySQL, aturan mobile-first |
| SRS v1.0 | [`SRS Aplikasi Web E-Commerce Frozen Food & Snack.docx`](../srs/SRS%20Aplikasi%20Web%20E-Commerce%20Frozen%20Food%20%26%20Snack.docx) | Kebutuhan fungsional (`AUTH`, `CAT`, `CART`, `CHK`, `ORD`), non-fungsional (`PER`, `SAF`, `SEC`, `SQA`), bisnis (`BR`), lainnya (`OR`) |
| API Contract | [`api-contract/API-CONTRACT.md`](../api-contract/API-CONTRACT.md) | Spesifikasi 22 endpoint, konvensi envelope, dan keputusan final `TBD-1`..`TBD-7` |
| OpenAPI 3.1 | [`api-contract/openapi.yaml`](../api-contract/openapi.yaml) | Skema request/response tervalidasi |
| TypeScript Types | [`api-contract/types.ts`](../api-contract/types.ts) | Definisi DTO, enum, konstanta, dan `ErrorCode` bersama |
| Diagram UML | [`diagram-usecase`](../diagram-usecase/README.md), [`Activity Diagram`](../Activity_Diagram_Frozen_Food_Snack_Ecommerce.pdf), [`diagram-sequence`](../diagram-sequence/README.md), [`diagram-class`](../diagram-class/README.md), [`diagram-object`](../diagram-object/README.md), [`diagram-deployment`](../diagram-deployment/README.md), [`state-machine-diagram`](../state-machine-diagram/README.md) | Alur aktor, lifeline, entitas domain, state lifecycle, snapshot data `OD-1` & `OD-2`, dan arsitektur produksi |
| Desain UI/UX Figma | [`Figma/Link Figma.md`](../Figma/Link%20Figma.md), [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg) | Design System *FrostBite & Snack* (palet warna, tipografi, komponen) dan spesifikasi visual **Layar 01–07** |

### 1.2 Guardrails & Larangan untuk AI Agent
1. **Stack Wajib (`CO-1`, `CO-2`, `CO-3`):** Next.js App Router (TypeScript), Tailwind CSS (+ komponen `shadcn/ui` di `src/components/ui/*`), Prisma ORM, MySQL 8.0. Dilarang menulis raw SQL (`SEC-2`).
2. **Kontrak Tipe Tunggal:** Salin atau re-export [`api-contract/types.ts`](../api-contract/types.ts) ke `src/types/api.ts`. **Dilarang** mengubah nama properti DTO, nama enum (`Role`, `OrderStatus`), kode error (`ErrorCode`), atau struktur envelope (`ApiSuccess<T>` / `ApiError`).
3. **Wajib Mengikuti Design System & Layar Figma (`Figma/All Ui Preview.jpg`):**
   - Gunakan identitas toko **FrostBite & Snack** (label atas `FROZEN FOOD & SNACK`, tagline *"Praktis, Beku Segar & Camilan Renyah"*).
   - Terapkan 6 token warna exact (`#EA580C`, `#F97316`, `#0284C7`, `#0F172A`, `#16A34A`, `#DC2626`) serta 3 font `next/font/google` (**Plus Jakarta Sans**, **Inter**, **JetBrains Mono**) sesuai Bagian 2.5.
   - Struktur visual halaman harus mengacu pada **Layar 01 s.d. Layar 07** di [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg).
4. **Layout Mobile-First Wajib (`AGENT.md`, `OE-2`, `OE-3`, `UI-1`, `CO-4`):**
   - Seluruh tampilan storefront dibungkus shell mobile-first **`max-w-[420px]`** (dalam rentang `max-w-md` / `420–480px`) yang dipusatkan secara horizontal (`mx-auto`) saat dibuka di desktop, dengan latar luar netral `#F1F5F9`.
   - Wajib tetap rapi dan bebas *horizontal overflow* pada viewport minimum **`360px`**.
5. **Pemisahan Login & Navigasi (`UI-7`):**
   - Halaman login pelanggan adalah `/login` (terpisah dari halaman login admin `/admin/login`).
   - Navigasi storefront **tidak boleh** menampilkan link, tombol, atau menu apa pun ke `/admin` atau `/admin/login`.
6. **Bahasa & Mata Uang (`CO-5`, `CO-6`, `OR-2`, `TBD-7`):**
   - Seluruh teks UI, label tombol, placeholder, dan pesan validasi menggunakan **Bahasa Indonesia**.
   - Format seluruh harga menggunakan helper Rupiah Indonesia tanpa desimal (contoh: `Rp 42.000`, `Rp 25.000`).
7. **Pemberitahuan Legal (`OR-4`):**
   - Tampilkan catatan kaki ringkas di halaman Katalog / Checkout: *"Gambar produk bersifat ilustratif. Data pelanggan hanya digunakan untuk pemrosesan pesanan."*
8. **Out of Scope v1.0 (Dilarang Ditambahkan):**
   - Tidak ada payment gateway (`BR-6`; pembayaran dicatat/diselesaikan di luar sistem seperti COD atau transfer manual).
   - Tidak ada integrasi API kurir atau perhitungan ongkos kirim (`AS-3`).
   - Tidak ada fitur promo, diskon, voucher, wishlist, ulasan produk, atau kolom `kategori` pada tabel `Product` (`TBD-2`).

---

## 2. Arsitektur Teknis, Skema Database & Struktur Folder

### 2.1 Skema Prisma Acuan (`prisma/schema.prisma`)
Track 1 bertanggung jawab menginisialisasi skema berikut agar 100% sinkron dengan Class Diagram (`OR-1`) dan seluruh endpoint Track 1–3:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

enum Role {
  CUSTOMER
  ADMIN
}

enum OrderStatus {
  PENDING
  DIPROSES
  DIKIRIM
  SELESAI
}

model User {
  id           String     @id @default(cuid())
  nama         String
  email        String     @unique
  passwordHash String
  role         Role       @default(CUSTOMER)
  createdAt    DateTime   @default(now())
  cartItems    CartItem[]
  orders       Order[]
}

model Product {
  id         String      @id @default(cuid())
  nama       String
  deskripsi  String      @db.Text
  harga      Int
  stok       Int
  imageUrl   String
  deletedAt  DateTime?
  createdAt  DateTime    @default(now())
  updatedAt  DateTime    @updatedAt
  cartItems  CartItem[]
  orderItems OrderItem[]

  @@index([deletedAt, createdAt])
}

model CartItem {
  id        String   @id @default(cuid())
  userId    String
  productId String
  qty       Int
  createdAt DateTime @default(now())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  product   Product  @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@unique([userId, productId])
  @@index([userId])
}

model Order {
  id            String      @id @default(cuid())
  userId        String
  namaPenerima  String
  alamatLengkap String      @db.Text
  telepon       String
  total         Int
  status        OrderStatus @default(PENDING)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt
  user          User        @relation(fields: [userId], references: [id])
  items         OrderItem[]

  @@index([userId, createdAt])
  @@index([status, createdAt])
}

model OrderItem {
  id          String  @id @default(cuid())
  orderId     String
  productId   String
  namaProduk  String
  hargaSatuan Int
  qty         Int
  order       Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product     Product @relation(fields: [productId], references: [id])

  @@index([orderId])
  @@index([productId])
}
```

### 2.2 Variabel Lingkungan Wajib (`OR-3`)
```env
DATABASE_URL="mysql://user:password@127.0.0.1:3306/ecommerce"
SESSION_SECRET="minimal-32-karakter-acak-rahasia-produksi"
UPLOAD_DIR="public/uploads/products"
```

### 2.3 Struktur Folder Target (Storefront & API Customer)
```text
src/
├── types/
│   └── api.ts                         # Re-export / salinan api-contract/types.ts
├── lib/
│   ├── prisma.ts                      # Singleton PrismaClient
│   ├── auth.ts                        # Hash bcrypt, sign/verify cookie `session`, getSession(), requireRole()
│   ├── api-response.ts                # Helper ok(), fail(), zodErrorToDetails()
│   └── format.ts                      # formatRupiah(amount: number), formatTanggalId(iso: string)
├── components/
│   ├── ui/                            # Komponen shadcn/ui (Button, Input, Card, Badge, Toast/Sonner, Skeleton)
│   └── customer/
│       ├── MobileShell.tsx            # Wrapper max-w-md mx-auto min-h-dvh bg-white shadow-sm
│       ├── CustomerHeader.tsx         # Header merek toko + status akun ringkas
│       ├── CustomerBottomNav.tsx      # Bottom nav 4 tab: Katalog, Keranjang (badge totalQty), Pesanan, Akun
│       ├── ProductCard.tsx            # Kartu produk grid + tombol + Keranjang
│       └── OrderStatusBadge.tsx       # Badge warna untuk PENDING/DIPROSES/DIKIRIM/SELESAI
└── app/
    ├── (customer)/
    │   ├── layout.tsx                 # MobileShell + CustomerHeader + CustomerBottomNav
    │   ├── page.tsx                   # / — Katalog Produk Publik
    │   ├── produk/[id]/page.tsx       # /produk/[id] — Detail Produk
    │   ├── login/page.tsx             # /login — Login Pelanggan
    │   ├── register/page.tsx          # /register — Registrasi Akun Pelanggan
    │   ├── keranjang/page.tsx         # /keranjang — Keranjang Belanja (Protected CUSTOMER)
    │   ├── checkout/page.tsx          # /checkout — Form Alamat & Konfirmasi Checkout (Protected CUSTOMER)
    │   └── pesanan/
    │       ├── page.tsx               # /pesanan — Riwayat Pesanan Saya (Protected CUSTOMER)
    │       └── [id]/page.tsx          # /pesanan/[id] — Detail Pesanan & Konfirmasi Checkout (?created=1)
    └── api/
        ├── auth/
        │   ├── register/route.ts      # POST
        │   ├── login/route.ts         # POST
        │   ├── logout/route.ts        # POST
        │   └── me/route.ts            # GET
        ├── products/
        │   ├── route.ts               # GET
        │   └── [id]/route.ts          # GET
        ├── cart/
        │   ├── route.ts               # GET
        │   └── items/
        │       ├── route.ts           # POST
        │       └── [itemId]/route.ts  # PATCH, DELETE
        └── orders/
            ├── route.ts               # POST, GET
            └── [id]/route.ts          # GET
```

### 2.4 Spesifikasi Shell & Navigasi Mobile-First Customer
- **Container Utama (`MobileShell`):** `max-w-[420px]` (dalam rentang `max-w-md` `420–480px` sesuai `AGENT.md` & Figma `360px–420px`) di tengah layar desktop (`bg-slate-100` / `#F1F5F9` di luar container, `bg-slate-50` / `#F8FAFC` atau `#FFFFFF` `min-h-dvh border-x border-slate-200` di dalam container).
- **Bottom Navigation Bar** (sticky bawah di dalam `max-w-[420px]`, latar `#FFFFFF` dengan border atas `#E2E8F0`, teks/ikon aktif `#EA580C`, nonaktif `#64748B`; tidak tampil pada `/login`, `/register`, `/produk/[id]`, dan `/checkout` agar fokus pada aksi utama):
  1. **Katalog** (`/`)
  2. **Keranjang** (`/keranjang`) — menampilkan label/badge angka `totalQty` (contoh: `Keranjang (3)`) dari `GET /api/cart` bila user login sebagai `CUSTOMER` dan `totalQty > 0`.
  3. **Pesanan Saya** (`/pesanan`)
  4. **Akun** — jika belum login mengarah ke `/login`; jika sudah login menampilkan drawer/sheet atau halaman ringkas nama/email + tombol **Keluar** (`POST /api/auth/logout`).

### 2.5 Design System & Pemetaan Layar Figma (*FrostBite & Snack — UI/UX Kit*)
Acuan visual resmi: [`Figma/Link Figma.md`](../Figma/Link%20Figma.md) dan [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg) (Bagian `00. Design System, Tokens & Komponen` serta `Layar 01`–`Layar 07`).

#### A. Palet Warna ("Food & Frost")
| Token | Hex | Kegunaan di Storefront Customer |
|---|---|---|
| **Snack Orange** (Primary) | `#EA580C` | CTA utama (`+ Keranjang`, `Lanjut ke Checkout`, `Buat Pesanan Sekarang`), gradien header auth, harga produk, tab aktif |
| **Warm Amber** (Accent) | `#F97316` | Pasangan gradien header auth (`from-[#EA580C] to-[#F97316]`), badge warning stok keranjang, badge status `PENDING` |
| **Frost Cyan** | `#0284C7` | Tag/chip aksen produk *Frozen*, box info metode pembayaran & kurir toko di Checkout, status `DIPROSES` |
| **Slate Dark** | `#0F172A` | Teks heading utama & identitas brand (khusus CMS Admin dipakai sebagai surface gelap) |
| **Fresh Emerald** | `#16A34A` | Toast sukses (`Berhasil ditambahkan ke keranjang!`), ikon/banner konfirmasi checkout berhasil, status `SELESAI`, border input valid |
| **Chili Red** | `#DC2626` | Banner & teks inline error form, overlay/badge `STOK HABIS`, ikon hapus item keranjang |
| **Netral Surface & Border** | `#FFFFFF` / `#F8FAFC` / `#F1F5F9` / `#E2E8F0` / `#64748B` | Kartu putih, latar halaman, latar desktop luar, border kartu/input, teks sekunder |

#### B. Tipografi Wajib (`next/font/google`)
| Elemen UI | Font | Ukuran & Ketebalan | Catatan Tailwind |
|---|---|---|---|
| **Heading App** | `Plus Jakarta Sans` | `20px` (`text-xl`), `Bold` (`font-bold`) | Judul brand, judul detail produk, judul konfirmasi |
| **Judul Kartu Produk & Section** | `Plus Jakarta Sans` | `14px` (`text-sm`), `SemiBold` (`font-semibold`) | Nama produk pada grid & keranjang |
| **Teks Deskripsi, Label & Form** | `Inter` | `12px–14px` (`text-xs`–`text-sm`), `Regular` (`font-normal`) | Body copy, input, label, pesan error |
| **Angka Harga Rupiah & ID Pesanan** | `JetBrains Mono` | `12px–18px`, `Medium/Bold` | Wajib memakai `tabular-nums` (`Rp 42.000`, `#ORD-...`) |

#### C. Badge Siklus Status Pesanan (`BR-3`)
- `PENDING` -> badge kuning/amber (`bg-amber-50 text-amber-700 border-amber-200`)
- `DIPROSES` -> badge Frost Cyan (`bg-sky-50 text-[#0284C7] border-sky-200`)
- `DIKIRIM` -> badge biru/indigo (`bg-indigo-50 text-indigo-700 border-indigo-200`)
- `SELESAI` -> badge Fresh Emerald (`bg-emerald-50 text-[#16A34A] border-emerald-200`)

#### D. Pemetaan 7 Layar Figma Storefront ke Route Next.js
| Layar Figma | Route Next.js | Ringkasan Komponen Visual Kunci (`All Ui Preview.jpg`) |
|---|---|---|
| **Layar 01** — Autentikasi: Login & Registrasi | `/register`, `/login` | Header gradien oranye (`#EA580C` -> `#F97316`) + badge `FROZEN FOOD & SNACK` + *FrostBite & Snack*, tab switcher *"Daftar Pelanggan Baru"* / *"Masuk (Login)"*, alert box merah validasi gagal, border hijau (valid) / merah (error) per input, tombol `#EA580C` *"Daftar & Masuk ke Katalog →"*, link *"Tanpa Login (CAT-5): Lihat Katalog Produk →"*, kotak catatan bcrypt & seeding |
| **Layar 02** — Katalog Produk Utama (Grid) | `/` | Header logo brand + *"FrostBite & Snack"* + *"Halo, [Nama]"* (jika login), search bar bulat *"Cari nugget, dimsum, cireng, keripik..."*, bar chip filter (*Semua*, *Stok Tersedia* -> `inStock=true`, plus chip quick-search kata kunci via `?q=` tanpa mengubah skema DB), grid 2 kolom kartu produk (`Stok: X`, overlay gelap + pill merah `#DC2626` `STOK HABIS` & tombol nonaktif bila stok 0), harga `JetBrains Mono` `#EA580C`, tombol `+ Keranjang`, footer info `OR-4`, Bottom Nav 4 tab |
| **Layar 03** — Detail Produk & Feedback Toast | `/produk/[id]` | Toast hijau mengambang `#16A34A` (*"Berhasil ditambahkan ke keranjang!"* + link *"Lihat"* ke `/keranjang`), gambar hero penuh + tombol back `←`, judul `Plus Jakarta Sans 20px Bold`, pill stok kanan atas, box harga abu-abu (`HARGA SATUAN (IDR)` + `"Maks. Pembelian: X (BR-4)"`), deskripsi produk, sticky bottom bar stepper `- qty +` + tombol `#EA580C` *"+ Tambah ke Keranjang • Rp ..."* |
| **Layar 04** — Keranjang Belanja Pelanggan | `/keranjang` | Header *"Keranjang Belanja"* + subtitle *"Tersimpan di akun Anda"* + pill amber *"X Baris Item"*, kartu item dengan thumbnail, harga satuan `JetBrains Mono`, tombol hapus merah, stepper `- qty +`, subtotal item kanan bawah, banner peringatan kuning saat `qty >= stok` (*"Batas stok tersedia tercapai"*), sticky summary *Total Jumlah Barang* + *Total Keseluruhan* + tombol `#EA580C` *"Lanjut ke Checkout (Isi Alamat) →"* |
| **Layar 05** — Checkout & Alamat Pengiriman | `/checkout` | Header back + *"Checkout & Alamat Pengiriman"*, kartu *Alamat Pengiriman Wajib* (`namaPenerima`, `telepon`, `alamatLengkap`), kartu *Ringkasan Item (Snapshot Harga)*, box info biru muda *Info Pembayaran & Kurir Toko* (COD / Transfer Bank Manual & kurir internal toko — `AS-2`, `AS-3`, `BR-6`), sticky footer *Total Pesanan* + tombol `#EA580C` *"Buat Pesanan Sekarang (Status: Pending)"* |
| **Layar 06** — Konfirmasi Pesanan Berhasil | `/pesanan/[id]?created=1` | Ikon centang besar `#16A34A`, pill hijau *"Keranjang Dikosongkan & Stok Dikurangi"*, judul *"Pesanan Berhasil Dibuat!"*, kartu ID Pesanan (`JetBrains Mono`) + pill status `• Pending`, kartu *Rincian Pesanan & Pembayaran*, box instruksi manual kuning (`BR-6`), tombol primer `#EA580C` *"Lihat Status di 'Pesanan Saya'"* dan tombol sekunder *"Kembali ke Katalog Produk"* |
| **Layar 07** — Riwayat "Pesanan Saya" & Detail | `/pesanan`, `/pesanan/[id]` | Header *"Pesanan Saya (Riwayat)"* + pill *"X Transaksi"*, chip filter status, kartu pesanan dengan ID `JetBrains Mono`, badge status, **stepper progres 4 tahap** (`1. Pending` -> `2. Diproses` -> `3. Dikirim` -> `4. Selesai`), rincian item snapshot + alamat kirim + total `JetBrains Mono` `#EA580C`, dan Bottom Nav |

---

## 3. Peta Route & Aturan Proteksi Sesi

| Route Halaman | Akses | Aturan Guard Server/Klien |
|---|---|---|
| `/` | Publik (`CAT-5`) | Bebas diakses tanpa login. |
| `/produk/[id]` | Publik (`CAT-3`, `CAT-5`) | Bebas diakses; jika produk tidak ada atau `deletedAt !== null` tampilkan halaman 404 produk tidak ditemukan. |
| `/register` | Publik (Guest) | Jika sudah login `CUSTOMER` -> redirect `/`. Jika sudah login `ADMIN` -> redirect `/admin`. |
| `/login` | Publik (Guest) | Jika sudah login `CUSTOMER` -> redirect `/`. Jika sudah login `ADMIN` -> redirect `/admin`. |
| `/keranjang` | `CUSTOMER` (`AUTH-8`) | Belum login -> redirect `/login?next=/keranjang`. Role `ADMIN` -> redirect `/admin`. |
| `/checkout` | `CUSTOMER` (`AUTH-8`, `CHK-1`) | Belum login -> redirect `/login?next=/checkout`. Role `ADMIN` -> redirect `/admin`. Jika keranjang kosong -> tampilkan empty state + tombol kembali ke `/`. |
| `/pesanan` | `CUSTOMER` (`AUTH-8`) | Belum login -> redirect `/login?next=/pesanan`. Role `ADMIN` -> redirect `/admin`. |
| `/pesanan/[id]` | `CUSTOMER` (`ORD-4`, `SEC-7`) | Belum login -> redirect `/login?next=/pesanan/[id]`. Jika order bukan milik user login -> tampilkan 404 *"Pesanan tidak ditemukan"*. |

---

## 4. Diagram Alur (Mermaid)

### 4.1 Alur Belanja End-to-End Pelanggan
```mermaid
flowchart TD
    A["Buka Katalog /"] --> B["Cari atau Filter Produk (GET /api/products)"]
    B --> C{"Pilih Aksi"}
    C -->|Lihat detail| D["Halaman /produk/[id] (GET /api/products/:id)"]
    C -->|Klik + Keranjang| E{"Sudah Login CUSTOMER?"}
    D --> E
    E -->|Belum| F["Redirect ke /login?next=... atau /register"]
    F --> G["Login/Register Berhasil -> Set Cookie session"]
    G --> H["POST /api/cart/items"]
    E -->|Sudah| H
    H --> I{"Stok Cukup?"}
    I -->|Tidak| J["Toast Error INSUFFICIENT_STOCK (409)"]
    I -->|Ya| K["Toast Sukses + Update Badge Keranjang"]
    K --> L["Buka /keranjang (GET /api/cart)"]
    L --> M["Ubah Qty (PATCH) / Hapus (DELETE)"]
    M --> N["Lanjut ke /checkout"]
    N --> O["Isi ShippingAddress (namaPenerima, alamatLengkap, telepon)"]
    O --> P["Submit POST /api/orders (prisma.$transaction)"]
    P --> Q{"Keranjang Isi & Stok Cukup?"}
    Q -->|Kosong| R["Error EMPTY_CART (400)"]
    Q -->|Stok Kurang| S["Rollback Transaksi -> Error INSUFFICIENT_STOCK (409)"]
    Q -->|Valid| T["Order PENDING + Snapshot OrderItem + Stok Berkurang + Cart Kosong"]
    T --> U["Redirect /pesanan/[id]?created=1 (Konfirmasi Pesanan)"]
    U --> V["Lihat Riwayat di /pesanan (GET /api/orders)"]
```

### 4.2 Alur Guard Sesi & Cookie HTTP-Only
```mermaid
flowchart TD
    R["Request ke Route Terproteksi / API Customer"] --> C{"Cookie session Ada & Signature Valid?"}
    C -->|Tidak| U["Page: Redirect /login?next=... | API: 401 UNAUTHORIZED"]
    C -->|Ya| D{"user.role == CUSTOMER?"}
    D -->|Tidak / ADMIN| F["Page: Redirect /admin | API: 403 FORBIDDEN"]
    D -->|Ya| OK["Lanjutkan Akses Data Milik user.id (SEC-7)"]
```

---

## 5. Spesifikasi Fungsional Rinci

### Modul 1 — Autentikasi Pelanggan
- **Traceability:** `SD-01`, `SD-02`, `SD-03` | `AUTH-1` s.d. `AUTH-10`, `SEC-1`, `SEC-4`, `CO-7`, `UI-2`, `UI-5`, `UI-6`.
- **Endpoint & DTO (`types.ts`):**
  - `POST /api/auth/register`: `RegisterRequest` -> `ApiSuccess<RegisterResponseData>` (`201`) + `Set-Cookie: session=...`
  - `POST /api/auth/login`: `LoginRequest` -> `ApiSuccess<LoginResponseData>` (`200`) + `Set-Cookie: session=...`
  - `POST /api/auth/logout`: tanpa body -> `ApiSuccess<null>` (`200`) + hapus cookie `session` (`Max-Age=0`)
  - `GET /api/auth/me`: -> `ApiSuccess<MeResponseData>` (`200`)
- **Spesifikasi Form & Validasi UI (`UI-5` — Mengacu Figma Layar 01):**
  1. **Halaman `/register` & `/login` (Tab Switcher Sesuai Layar 01):**
     - Header atas memakai gradien `#EA580C` → `#F97316` dengan badge `FROZEN FOOD & SNACK`, judul *FrostBite & Snack*, dan tagline *"Praktis, Beku Segar & Camilan Renyah"*.
     - Tab switcher di bawah header: **"Daftar Pelanggan Baru"** (`/register`) dan **"Masuk (Login)"** (`/login`).
     - Di bagian bawah form tampilkan tautan cepat *"Tanpa Login (CAT-5): Lihat Katalog Produk →"* mengarah ke `/` serta kotak informasi keamanan hashing `bcrypt`.
  2. **Form `/register`:**
     - Field: `nama` (wajib, teks), `email` (wajib, email valid), `password` (wajib, min 8 karakter, tipe `password` dengan toggle lihat/sembunyikan).
     - Feedback visual per field: border hijau `#16A34A` + teks valid saat lolos validasi, atau border merah `#DC2626` + pesan error inline di bawah field, ditambah banner alert merah di atas form bila submit gagal.
     - Tombol utama full-width `#EA580C`: *"Daftar & Masuk ke Katalog →"* (disabled + spinner saat submitting).
     - Server wajib memaksa `role = "CUSTOMER"` (`AUTH-10`), menormalisasi `email.trim().toLowerCase()`, meng-hash password dengan `bcrypt` (`saltRounds >= 10`), dan menyimpan cookie HTTP-only.
  3. **Form `/login`:**
     - Field: `email`, `password`. Tombol utama `#EA580C`: *"Masuk ke Katalog →"*. Tautan ke `/register`.
     - Setelah sukses `200`, jika ada parameter `?next=` yang valid (relative path diawali `/` dan bukan `/admin*`) dan `user.role === "CUSTOMER"`, redirect ke `next`; selain itu redirect ke `data.redirectTo` (`"/"` atau `"/admin"`).
     - Jika `401 UNAUTHORIZED`, tampilkan banner alert merah `#DC2626`: *"Email atau kata sandi salah"* tanpa membocorkan field mana yang salah.
- **Error Code Handling:**
  - `400 VALIDATION_ERROR`: tampilkan pesan di bawah masing-masing field dari `error.details`.
  - `409 CONFLICT`: tampilkan error di bawah field `email`: *"Email sudah terdaftar"*.
  - `401 UNAUTHORIZED`: tampilkan banner error login.
- **Edge Cases:**
  - Registrasi dengan spasi di awal/akhir email (`" Rani@mail.com "`) dinormalisasi agar tidak membuat akun duplikat.
  - Password tidak pernah dikembalikan pada response API maupun RSC props.
- **Acceptance Criteria:**
  - Pelanggan baru berhasil daftar dengan password >= 8 karakter, langsung mendapat cookie `session` HTTP-only, dan masuk ke `/`.
  - Registrasi ulang dengan email yang sama gagal `409 CONFLICT` dan form menampilkan pesan jelas.
  - Login dengan kredensial salah gagal `401` dengan pesan generik *"Email atau kata sandi salah"*.
  - Logout menghapus cookie sesi dan mengarahkan ke `/login` atau `/`.

---

### Modul 2 — Katalog, Detail & Pencarian Produk
- **Traceability:** `SD-04`, `SD-05`, `SD-06` | `CAT-1` s.d. `CAT-5`, `TBD-1`, `TBD-2`, `PER-1`, `PER-3`, `OR-2`, `OR-4`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/products?q=&inStock=&page=&limit=`: `ListProductsQuery` -> `ApiSuccess<ProductDTO[]>` + `PaginationMeta`
  - `GET /api/products/:id`: -> `ApiSuccess<ProductDTO>`
- **Aturan UI & Komponen (Mengacu Figma Layar 02 & Layar 03):**
  1. **Halaman Katalog `/` (`Layar 02`):**
     - Header menampilkan logo brand *FrostBite & Snack* + sapaan personal *"Halo, [Nama]"* bila sudah login + badge status koneksi/info.
     - Search bar bulat (*"Cari nugget, dimsum, cireng, keripik..."*, debounce `300ms` atau submit enter) memanggil `GET /api/products?q=...`.
     - Bar chip filter horizontal: **"Semua"** (default) dan **"Stok Tersedia"** (`inStock=true`); opsional chip quick-search kata kunci (mis. *"Frozen"* / *"Snack"*) dipetakan langsung ke parameter `?q=` tanpa menambah kolom `kategori` pada database (`TBD-2`).
     - Grid **2 kolom** (`grid-cols-2 gap-3`) di dalam `max-w-[420px]` / `max-w-md` (tetap terbaca rapi pada `360px`).
     - Setiap `ProductCard` wajib memuat (`CAT-2`): gambar produk (`aspect-square object-cover rounded-lg`) dengan badge stok pojok kanan bawah (`Stok: 18`), nama produk `Plus Jakarta Sans 14px SemiBold` (`line-clamp-2`), harga `JetBrains Mono` `#EA580C` (`Rp 42.000`), dan tombol full-width `#EA580C` **"+ Keranjang"** (1 ketukan dari katalog — `SQA-1`). Untuk `stok === 0`, gambar diberi overlay gelap + pill merah `#DC2626` **`STOK HABIS`** dan tombol abu-abu disabled **`Stok Habis`** (`TBD-1`).
     - State layar: Skeleton grid 4–6 kartu saat loading; Empty state *"Produk tidak ditemukan"* + tombol reset filter jika pencarian kosong; Pagination/tombol *"Muat Lebih Banyak"* atau navigasi halaman menggunakan `meta`.
     - Catatan kaki `OR-4` tampil di bagian bawah katalog sebelum Bottom Nav.
  2. **Halaman Detail `/produk/[id]` (`Layar 03`):**
     - Toast mengambang hijau `#16A34A` di bagian atas layar saat produk berhasil ditambahkan: *"Berhasil ditambahkan ke keranjang!"* + tombol/link **"Lihat"** ke `/keranjang` (`UI-6`).
     - Gambar hero rasio `4:3` / `1:1` dengan tombol kembali `←` melayang di pojok kiri atas, judul `Plus Jakarta Sans 20px Bold`, pill stok kanan atas (`Stok: 18` atau `Stok Habis`), box harga abu-abu (`HARGA SATUAN (IDR)` dalam `JetBrains Mono` `#EA580C` + teks *"Maks. Pembelian: X (BR-4)"*), bagian **Deskripsi Produk**, dan sticky bottom bar berisi stepper `- 1 +` serta tombol `#EA580C` **"+ Tambah ke Keranjang • Rp ..."**.
- **Logika Server:**
  - Query publik wajib menyaring `deletedAt: null` (`PRD-4`).
  - Field `tersedia` dihitung sebagai `product.stok > 0 && product.deletedAt === null`.
  - Default `limit = 20`, maks `50`.
- **Error Code Handling:**
  - `404 NOT_FOUND` pada `/produk/[id]` (produk tidak ada atau sudah soft-delete) -> tampilkan state *"Produk tidak tersedia"* + tombol kembali ke `/`.
- **Edge Cases:**
  - Jika pengunjung belum login mengetuk tombol **"+ Keranjang"** di katalog atau detail produk (`POST /api/cart/items` mengembalikan `401` atau sesi tidak ada), arahkan ke `/login?next=/` (atau `/login?next=/produk/[id]`) dengan pesan info *"Silakan login untuk menambahkan produk ke keranjang"*.
- **Acceptance Criteria:**
  - Katalog dapat diakses tanpa login (`CAT-5`) dan menampilkan seluruh produk aktif; produk dengan `stok === 0` tetap terlihat dengan label *Habis* dan tombol beli nonaktif (`TBD-1`).
  - Pencarian `?q=nugget` memfilter produk secara case-insensitive dan dapat dikombinasikan dengan `?inStock=true`.

---

### Modul 3 — Keranjang Belanja
- **Traceability:** `SD-07`, `SD-08`, `SD-09`, `SD-10` | `CART-1` s.d. `CART-7`, `TBD-3`, `SEC-7`, `SQA-1`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/cart`: -> `ApiSuccess<CartSummaryDTO>`
  - `POST /api/cart/items`: `AddCartItemRequest` -> `ApiSuccess<AddCartItemResponseData>` (`201` item baru / `200` akumulasi)
  - `PATCH /api/cart/items/:itemId`: `UpdateCartItemRequest` -> `ApiSuccess<UpdateCartItemResponseData>` (`200`)
  - `DELETE /api/cart/items/:itemId`: -> `ApiSuccess<DeleteCartItemResponseData>` (`200`)
- **Aturan UI & Komponen (`/keranjang` — Mengacu Figma Layar 04):**
  - Header *"Keranjang Belanja"* + subtitle *"Tersimpan di akun Anda (CART-7)"* + pill amber kanan atas *"X Baris Item"*.
  - Daftar `CartItemDTO`: kartu putih dengan thumbnail gambar, nama produk (link ke `/produk/[id]`), harga satuan `JetBrains Mono`, tombol ikon **Hapus** merah `#DC2626` di kanan atas kartu, stepper `-` / angka `qty` / `+`, dan subtotal baris `JetBrains Mono` di kanan bawah (`qty * product.harga`). Jika `item.qty >= item.product.stok`, tampilkan banner peringatan kuning/amber di dalam kartu (*"Batas stok tersedia tercapai (Maks. X tersisa)"*).
  - Bar ringkasan sticky di atas Bottom Nav: baris *Total Jumlah Barang* (`totalQty` unit) + baris *Total Keseluruhan* (`totalHarga` dalam `JetBrains Mono` `#EA580C`) + tombol utama full-width `#EA580C` **"Lanjut ke Checkout (Isi Alamat) →"**.
  - Empty state: ikon keranjang kosong + *"Keranjang belanja Anda masih kosong"* + tombol **"Belanja Sekarang"** ke `/`.
- **Logika Server:**
  - `POST /api/cart/items`: cek produk `deletedAt === null`. Jika sudah ada `(userId, productId)` di `CartItem`, jumlahkan `newQty = existing.qty + qty` (`CART-2`). Jika `newQty > product.stok` -> tolak `409 INSUFFICIENT_STOCK` beserta `details: { productId, requestedQty: newQty, availableStock: product.stok }` (`CART-5`).
  - `PATCH /api/cart/items/:itemId`: pastikan `CartItem.userId === session.userId` (jika bukan -> `404 NOT_FOUND`, `SEC-7`). Jika `qty === 0`, hapus baris dan return `{ deleted: true, item: null, cart }` (`TBD-3`). Jika `qty > product.stok`, tolak `409 INSUFFICIENT_STOCK`.
  - `DELETE /api/cart/items/:itemId`: pastikan `CartItem.userId === session.userId`, hapus baris, hitung ulang ringkasan `cart`.
  - Keranjang persisten di MySQL sehingga tetap ada setelah logout & login kembali (`CART-7`).
- **Edge Cases:**
  - **Tombol `+` ditekan melebihi stok:** nonaktifkan tombol `+` saat `item.qty >= item.product.stok` dan tampilkan teks kecil *"Maksimal sesuai stok tersedia (X)"*; jika tetap terkirim ke API, tangani `409 INSUFFICIENT_STOCK` dengan toast peringatan.
  - **Tombol `-` ditekan saat `qty === 1`:** meminta konfirmasi ringan atau langsung mengirim `qty: 0` sehingga item terhapus otomatis sesuai `TBD-3`.
  - **Double-tap cepat pada stepper:** kunci tombol item yang sedang mutasi (`pendingItemId`) sampai request selesai agar qty tidak lompat.
  - **Produk berubah stok/terhapus oleh Admin saat berada di keranjang:** jika `product.stok < item.qty`, beri peringatan pada item di halaman `/keranjang` agar user menyesuaikan qty sebelum checkout.
- **Acceptance Criteria (Mengacu Snapshot `OD-1`):**
  - Menambah `Nugget Ayam` (`PRD-001`, `harga: 25000`, `qty: 2`) dan `Kentang Goreng` (`PRD-002`, `harga: 25000`, `qty: 1`) menghasilkan `totalItems = 2`, `totalQty = 3`, `totalHarga = 75000`.
  - Menambah `PRD-001` lagi sebanyak `1` memperbarui baris yang sama menjadi `qty = 3` (bukan membuat baris duplikat).
  - Logout lalu login ulang mempertahankan isi keranjang yang sama dari database.

---

### Modul 4 — Checkout & Pembuatan Pesanan
- **Traceability:** `SD-11`, `SD-12`, `SD-13` | `CHK-1` s.d. `CHK-8`, `SAF-1`, `PER-4`, `BR-1` s.d. `BR-6`.
- **Endpoint & DTO (`types.ts`):**
  - `POST /api/orders`: `CheckoutRequest` (`{ alamat: ShippingAddressDTO }`) -> `ApiSuccess<CheckoutResponseData>` (`201 Created`)
- **Aturan UI & Komponen (`/checkout` & Konfirmasi Pesanan — Mengacu Figma Layar 05 & Layar 06):**
  1. **Bagian Alamat Pengiriman Wajib (`Layar 05` — `ShippingAddressDTO`, `CHK-2`, `SD-12`):**
     - Kartu putih *Alamat Pengiriman Wajib* berisi:
       - `namaPenerima` (input teks, wajib, min 1 karakter; boleh di-prefill dengan `user.nama` sebagai kenyamanan namun tetap bisa diedit)
       - `telepon` (input `tel`, wajib, min 8 karakter, format angka/telepon valid)
       - `alamatLengkap` (textarea, wajib, min 5 karakter, placeholder contoh: *"Jl. Melati No. 12, Bandung"*)
  2. **Bagian Ringkasan Item (`GET /api/cart`):** kartu putih *Ringkasan Item (Snapshot Harga)* menampilkan daftar `qty × namaProduk` dan subtotal masing-masing item (`JetBrains Mono`).
  3. **Box Info Pembayaran & Kurir Toko (`BR-6`, `AS-2`, `AS-3`):** Box info biru muda (`bg-sky-50 border-sky-200`) bertuliskan *"Pembayaran dilakukan melalui COD (Bayar di Tempat) atau Transfer Bank Manual setelah pesanan dibuat. Pengiriman ditangani langsung oleh kurir internal toko."*
  4. **Sticky Footer Checkout:** Tampilkan *Total Pesanan* (`JetBrains Mono` `#EA580C`) + tombol full-width `#EA580C` *"Buat Pesanan Sekarang (Status: Pending)"* (loading spinner + disabled selama submit untuk mencegah double-order).
  5. **Halaman Konfirmasi Pesanan (`Layar 06` — `SD-13`, `CHK-8`):** Setelah `POST /api/orders` mengembalikan `201`, arahkan ke `/pesanan/[id]?created=1` yang menampilkan ikon centang besar `#16A34A`, pill hijau *"Keranjang Dikosongkan & Stok Dikurangi"*, judul *"Pesanan Berhasil Dibuat!"*, kartu ID Pesanan (`JetBrains Mono`) + pill status `• Pending`, kartu *Rincian Pesanan & Pembayaran*, box instruksi pembayaran manual kuning (`BR-6`), tombol primer `#EA580C` *"Lihat Status di 'Pesanan Saya'"* (`/pesanan`), dan tombol sekunder *"Kembali ke Katalog Produk"* (`/`).
- **Logika Server Atomik (`prisma.$transaction` — `CHK-3` s.d. `CHK-7`, `SAF-1`):**
  1. Validasi body `alamat` (`namaPenerima`, `alamatLengkap`, `telepon`). Gagal -> `400 VALIDATION_ERROR`.
  2. Di dalam `prisma.$transaction(async (tx) => ...)`:
     - Ambil `cartItems` milik `session.userId` beserta `product`. Jika kosong -> lempar `400 EMPTY_CART`.
     - Untuk setiap `item`: jalankan pengurangan stok bersyarat `tx.product.updateMany({ where: { id: item.productId, deletedAt: null, stok: { gte: item.qty } }, data: { stok: { decrement: item.qty } } })`. Jika `count !== 1`, lempar `409 INSUFFICIENT_STOCK` (memicu `ROLLBACK` otomatis).
     - Hitung `total = sum(item.product.harga * item.qty)` (`CHK-5`).
     - Buat `Order` (`status: "PENDING"`, simpan `namaPenerima`, `alamatLengkap`, `telepon`, `total`) dan `OrderItem` dengan **snapshot** `namaProduk: item.product.nama` dan `hargaSatuan: item.product.harga` (`BR-5`, `CHK-3`).
     - Hapus seluruh `CartItem` milik `session.userId` (`CHK-7`).
  3. Kembalikan `OrderDTO` lengkap (`201 Created`).
- **Error Code Handling:**
  - `400 EMPTY_CART`: tampilkan alert & arahkan kembali ke `/`.
  - `400 VALIDATION_ERROR`: tampilkan pesan di bawah field `alamat.*` yang salah (`UI-5`).
  - `409 INSUFFICIENT_STOCK`: tampilkan pesan jelas produk mana yang stoknya kurang, lalu tombol kembali ke `/keranjang` untuk menyesuaikan jumlah.
- **Acceptance Criteria (Mengacu Snapshot `OD-2`):**
  - Checkout `Nugget Ayam (2 × 25.000)` + `Kentang Goreng (1 × 25.000)` membuat `Order` berstatus `PENDING` dengan `total = 75000`, mengurangi stok kedua produk, dan mengosongkan keranjang.
  - Jika salah satu produk stoknya kurang saat submit, transaksi di-rollback 100%: tidak ada `Order` baru, stok produk lain tidak berkurang, dan keranjang tetap utuh.

---

### Modul 5 — Riwayat & Detail Pesanan Saya
- **Traceability:** `SD-14`, `SD-15` | `ORD-1` s.d. `ORD-4`, `SEC-7`, `BR-5`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/orders?status=&page=&limit=`: `ListMyOrdersQuery` -> `ApiSuccess<OrderSummaryDTO[]>` + `PaginationMeta`
  - `GET /api/orders/:id`: -> `ApiSuccess<OrderDTO>`
- **Aturan UI & Komponen (Mengacu Figma Layar 07):**
  1. **Halaman `/pesanan` (`Layar 07`):**
     - Header *"Pesanan Saya (Riwayat)"* + subtitle *"Diurutkan dari terbaru"* + pill *"X Transaksi"*.
     - Chip filter status: *Semua*, `PENDING`, `DIPROSES`, `DIKIRIM`, `SELESAI`.
     - Kartu daftar pesanan diurutkan terbaru lebih dulu (`createdAt DESC` — `ORD-1`), masing-masing menampilkan: ID pesanan (`JetBrains Mono`), tanggal pesanan, badge status terkini (`OrderStatusBadge`), ringkasan **stepper progres 4 tahap** (`1. Pending` -> `2. Diproses` -> `3. Dikirim` -> `4. Selesai`), jumlah item (`itemCount`), total harga `JetBrains Mono` `#EA580C`, dan tombol *"Detail →"* ke `/pesanan/[id]`.
     - Empty state: *"Belum ada pesanan"* + tombol *"Mulai Belanja"*.
  2. **Halaman `/pesanan/[id]` (`Layar 06` saat `?created=1` / `Layar 07` Detail):**
     - Jika query `?created=1` ada, tampilkan tampilan konfirmasi pesanan berhasil (`Layar 06`, `CHK-8`).
     - Tampilkan ID pesanan (`JetBrains Mono`), tanggal dibuat, badge status saat ini beserta **stepper progres 4 tahap** (`1. Pending` -> `2. Diproses` -> `3. Dikirim` -> `4. Selesai`), kartu **Alamat Pengiriman** (`namaPenerima`, `telepon`, `alamatLengkap`), daftar **Item Pesanan** (`namaProduk`, `qty × hargaSatuan`, `subtotal`), dan **Total Pesanan** (`JetBrains Mono` `#EA580C`).
- **Logika Server & Keamanan (`ORD-4`, `SEC-7`, `BR-5`):**
  - `GET /api/orders` wajib memfilter `where: { userId: session.userId }`.
  - `GET /api/orders/:id` wajib mencari `where: { id, userId: session.userId }`. Jika order tidak ada atau milik user lain -> kembalikan `404 NOT_FOUND` (jangan membocorkan keberadaan ID order orang lain).
  - Data item & total dibaca dari snapshot `OrderItem` dan `Order.total`, bukan dari tabel `Product.harga` saat ini (`BR-5`).
- **Acceptance Criteria:**
  - Jika Admin menaikkan harga `Kentang Goreng` menjadi `26000` setelah checkout `OD-2`, halaman `/pesanan/[id]` tetap menampilkan `hargaSatuan = 25000` dan `total = 75000`.
  - Customer A yang mencoba mengakses `/pesanan/[id_milik_B]` atau `GET /api/orders/[id_milik_B]` mendapat respons `404 NOT_FOUND`.

---

## 6. Kebutuhan Non-Fungsional, Keamanan & Kinerja

| Kode | Ketentuan Implementasi |
|---|---|
| **PER-1** | Halaman katalog `/` dan query `GET /api/products` harus merespons < 2 detik pada beban normal hingga 500 produk (manfaatkan index `[deletedAt, createdAt]` dan pagination `limit <= 50`). |
| **PER-2** | Desain query Prisma ringkas tanpa N+1 (`include` atau `select` terarah) agar mendukung >= 50 pengguna penelusur bersamaan. |
| **PER-3** | Gunakan optimasi gambar Next.js (`next/image` atau dimensi terukur) agar transfer gambar katalog <= ~1 MB per layar. |
| **PER-4** | Checkout (`POST /api/orders`) selesai < 3 detik pada beban normal. |
| **SAF-1** | Checkout atomik 100% di dalam `prisma.$transaction`. |
| **SEC-1..SEC-4** | Hashing `bcrypt`, query terparameterisasi Prisma, validasi input server (Zod) + auto-escaping React JSX, cookie `session` `HttpOnly` (+ `Secure` di produksi). |
| **SEC-7** | Seluruh akses `/api/cart*` dan `/api/orders*` wajib memverifikasi `userId === session.userId` di server. |
| **Error Fallback** | Kesalahan server tak terduga pada seluruh Route Handler wajib ditangani `try/catch` dan mengembalikan `500 INTERNAL_ERROR` tanpa membocorkan stack trace. |
| **SQA-1..SQA-5** | Aksi utama (*+ Keranjang*, *Checkout*) terjangkau 1 ketukan; tidak ada state database parsial. |

---

## 7. Urutan Implementasi AI Agent & Checklist UAT (Track 1 & Track 2)

### 7.1 Urutan Kerja Paralel
1. **Track 1 (Pondasi + Auth + Katalog):**
   - Inisialisasi Next.js App Router, Tailwind CSS, shadcn/ui, `src/types/api.ts` (dari `api-contract/types.ts`), `prisma/schema.prisma`, `src/lib/*`.
   - Implementasi `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /api/products`, `GET /api/products/:id`.
   - Bangun `MobileShell`, `/`, `/produk/[id]`, `/login`, `/register`.
2. **Track 2 (Keranjang + Checkout + Riwayat Pesanan):**
   - Implementasi `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId`, `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`.
   - Bangun `/keranjang`, `/checkout`, `/pesanan`, `/pesanan/[id]` + badge keranjang pada `CustomerBottomNav`.

### 7.2 Checklist Verifikasi / UAT Storefront
- [ ] **Kepatuhan Design System Figma (`Figma/All Ui Preview.jpg`):** Warna utama `#EA580C` & `#F97316`, aksen `#0284C7`, sukses `#16A34A`, error `#DC2626`, font `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`, merek *FrostBite & Snack*, dan tata letak **Layar 01–07** sesuai desain.
- [ ] Viewport `360px` dan desktop (`max-w-[420px]` / `max-w-md` terpusat) tidak ada scroll horizontal dan semua tombol mudah disentuh.
- [ ] Registrasi akun baru (`AUTH-1..4`), login (`AUTH-5`), gagal login pesan generik, logout (`AUTH-9`), proteksi route (`AUTH-8`).
- [ ] Katalog tanpa login (`CAT-5`), search `?q=` (`CAT-4`), produk stok 0 tampil overlay `STOK HABIS` (`TBD-1`), detail produk + toast hijau (`CAT-3`, `UI-6`).
- [ ] Tambah ke keranjang (`CART-1`), akumulasi item sama (`CART-2`), batas stok (`CART-5`), `qty = 0` hapus otomatis (`TBD-3`), hapus item (`CART-4`), persistensi lintas login (`CART-7`).
- [ ] Checkout sukses `prisma.$transaction` (`CHK-3..8`, `SAF-1`), rollback penuh saat stok kurang, alamat wajib diisi (`CHK-2`), halaman konfirmasi Layar 06 tampil.
- [ ] Riwayat pesanan urut terbaru (`ORD-1`) + stepper 4 tahap (`Layar 07`), snapshot harga tetap utuh walau harga produk diubah Admin (`BR-5`), akses order customer lain ditolak `404` (`ORD-4`, `SEC-7`).
