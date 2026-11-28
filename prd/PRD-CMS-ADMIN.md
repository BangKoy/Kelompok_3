# PRD — CMS / Back-Office Admin (Aplikasi Web E-Commerce Frozen Food & Snack)

**Versi Dokumen:** `1.0.0`  
**Target Pembaca:** AI Agentic Coding & Tim Pengembang Kelompok 3 (Track 3)  
**Cakupan Peran:** Admin (`ADMIN`)  
**Cakupan Endpoint:** 12 Endpoint (`POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, dan 9 endpoint `/api/admin/*`)  
**Cakupan Sequence Diagram:** `SD-02`, `SD-03`, `SD-16` s.d. `SD-29`

---

## 1. Metadata & Konteks Eksekusi AI Agent

Dokumen ini adalah spesifikasi deterministik untuk membangun **CMS / Back-Office Admin** pada **Aplikasi Web E-Commerce Frozen Food & Snack**. Seluruh rute `/admin/*`, mekanisme login admin terpisah, layout mobile-first sesuai `AGENT.md`, aturan upload gambar, transisi status pesanan satu arah, dan proteksi role dikunci agar AI coding agent dapat mengimplementasikannya secara paralel dan konsisten dengan Storefront Customer.

### 1.1 Sumber Kebenaran Tunggal (Single Source of Truth)
| Artefak | Lokasi | Peran Acuan |
|---|---|---|
| Prompt & Stack | [`AGENT.md`](../AGENT.md) | Stack Next.js App Router, Tailwind CSS, Prisma, MySQL, aturan mobile-first |
| SRS v1.0 | [`SRS Aplikasi Web E-Commerce Frozen Food & Snack.docx`](../srs/SRS%20Aplikasi%20Web%20E-Commerce%20Frozen%20Food%20%26%20Snack.docx) | Kebutuhan fungsional (`AUTH`, `DSH`, `PRD`, `TRX`, `CUS`), keselamatan (`SAF`), keamanan (`SEC`), bisnis (`BR`) |
| API Contract | [`api-contract/API-CONTRACT.md`](../api-contract/API-CONTRACT.md) | Spesifikasi 22 endpoint, envelope, error code, keputusan final `TBD-4`..`TBD-7` |
| OpenAPI 3.1 | [`api-contract/openapi.yaml`](../api-contract/openapi.yaml) | Skema request/response tervalidasi |
| TypeScript Types | [`api-contract/types.ts`](../api-contract/types.ts) | Definisi DTO, `ORDER_STATUS_FLOW`, `DeleteType`, dan `ErrorCode` bersama |
| Diagram UML | [`diagram-usecase`](../diagram-usecase/README.md), [`Activity Diagram`](../Activity_Diagram_Frozen_Food_Snack_Ecommerce.pdf), [`diagram-sequence`](../diagram-sequence/README.md), [`diagram-class`](../diagram-class/README.md), [`diagram-object`](../diagram-object/README.md), [`diagram-deployment`](../diagram-deployment/README.md), [`state-machine-diagram`](../state-machine-diagram/README.md) | Alur Admin, SD-02/03 & SD-16..29, state machine status, soft-delete produk, dan penyimpanan file `public/` |
| Desain UI/UX Figma | [`Figma/Link Figma.md`](../Figma/Link%20Figma.md), [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg) | Design System *FrostBite & Snack* (tema Admin `#0F172A` + `#0284C7`, tipografi) dan spesifikasi visual **Layar 08–12** |

### 1.2 Guardrails & Larangan untuk AI Agent
1. **Stack Wajib (`CO-1`, `CO-2`, `CO-3`):** Next.js App Router (TypeScript), Tailwind CSS (+ komponen `shadcn/ui`), Prisma ORM, MySQL 8.0. Dilarang menulis raw SQL (`SEC-2`).
2. **Kontrak Tipe Tunggal:** Gunakan `src/types/api.ts` (salinan/re-export [`api-contract/types.ts`](../api-contract/types.ts)). **Dilarang** mengubah nama field DTO, enum (`Role`, `OrderStatus`), `ORDER_STATUS_FLOW`, atau `ErrorCode`.
3. **Wajib Mengikuti Design System & Layar Figma Admin (`Figma/All Ui Preview.jpg`):**
   - Gunakan tema Back-Office Admin: **Slate Dark (`#0F172A`)** untuk header, kartu hero pendapatan, header kartu transaksi, & bottom nav; **Frost Cyan (`#0284C7`)** untuk tombol aksi utama CMS Admin (`+ Tambah`, `Simpan Produk`, `Majukan Status`), ditambah warna domain `#EA580C`, `#F97316`, `#16A34A`, `#DC2626`.
   - Terapkan 3 font `next/font/google`: **Plus Jakarta Sans**, **Inter**, dan **JetBrains Mono** (`tabular-nums` untuk angka Rupiah & ID pesanan).
   - Struktur visual halaman harus mengacu pada **Layar 08 s.d. Layar 12** di [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg) (dan `/admin/login` konsisten tema Slate Dark + Frost Cyan).
4. **Layout Mengikuti `AGENT.md` (Mobile-First):**
   - Seluruh halaman CMS Admin (termasuk `/admin/login`) **wajib menggunakan container `max-w-[420px]`** (dalam rentang `max-w-md` `420–480px`, `mx-auto min-h-dvh`) yang dipusatkan saat dibuka di desktop (`UI-1`, `OE-2`, `OE-3`, `CO-4`).
   - Karena layar berlebar mobile (`360px–420px`), **dilarang memakai tabel HTML lebar dengan banyak kolom** yang menyebabkan scroll horizontal berantakan; gunakan desain **kartu ringkas (*stacked cards*)** dan daftar vertikal sesuai Layar 08–12.
5. **Login Admin Terpisah (`/admin/login`):**
   - Halaman masuk Admin dibuat terpisah di `/admin/login` (bukan digabung di UI `/login` milik pelanggan).
   - Tidak ada fitur registrasi Admin di UI; akun Admin dibuat lewat `prisma/seed.ts` (`AUTH-10`).
6. **Pemisahan Navigasi & Otorisasi Server (`UI-7`, `SEC-5`, `BR-7`):**
   - Area Admin memiliki layout dan bottom navigation sendiri, terpisah total dari etalase pelanggan.
   - Pemeriksaan `session` dan `role === "ADMIN"` **wajib dilakukan di sisi server** (Server Component layout `/admin/(protected)/layout.tsx` dan setiap Route Handler `/api/admin/*`). Penyembunyian menu di UI saja dilarang keras.
7. **Privasi Kredensial Pelanggan (`CUS-3`):**
   - `passwordHash` **tidak boleh pernah** dipilih (`select`), dikirim di JSON response, atau ditampilkan di halaman `/admin/pelanggan` maupun detail order.
8. **Larangan Mengarang Endpoint Baru:**
   - Gunakan tepat endpoint yang tercantum pada [`api-contract/openapi.yaml`](../api-contract/openapi.yaml). Untuk memuat data awal produk pada form edit `/admin/produk/[id]/edit`, ambil langsung lewat Prisma di Server Component halaman tersebut (setelah guard `ADMIN`), lalu kirim perubahan ke `PATCH /api/admin/products/:id`.
9. **Out of Scope v1.0 (Dilarang Ditambahkan):**
   - Tidak ada sub-role admin atau manajemen staff (`AS-4`).
   - Tidak ada manajemen kategori produk (`TBD-2`), diskon/voucher, payment gateway (`BR-6`), atau integrasi kurir (`AS-3`).

---

## 2. Arsitektur Teknis, Upload Gambar & Seeding Admin

### 2.1 Struktur Folder Target (CMS Admin & API Admin)
```text
prisma/
├── schema.prisma                              # Didefinisikan bersama (lihat PRD Customer Bagian 2.1)
└── seed.ts                                    # Seeding akun ADMIN awal (AUTH-10) + contoh produk opsional
public/
└── uploads/
    └── products/                              # Direktori penyimpanan gambar produk (Deployment Diagram, TBD-6)
src/
├── lib/
│   ├── auth.ts                                # getSession(), requireRole("ADMIN")
│   ├── upload.ts                              # Validasi JPG/PNG/WebP <= 2MB & simpan file aman (SEC-6)
│   └── format.ts                              # formatRupiah(), formatTanggalId()
├── components/
│   └── admin/
│       ├── AdminMobileShell.tsx               # Wrapper max-w-md mx-auto min-h-dvh bg-white shadow-sm
│       ├── AdminHeader.tsx                    # Header "Admin Toko" + tombol Logout (SD-03)
│       ├── AdminBottomNav.tsx                 # Bottom nav 4 tab: Dashboard, Produk, Pesanan, Pelanggan
│       ├── KpiCard.tsx                        # Kartu ringkasan metrik dashboard
│       ├── ProductForm.tsx                    # Reusable form Tambah/Ubah produk + preview gambar
│       ├── DeleteProductDialog.tsx            # Dialog konfirmasi destruktif hapus produk (SAF-2)
│       └── OrderStatusControl.tsx             # Kontrol maju 1 tahap status pesanan + konfirmasi
└── app/
    ├── admin/
    │   ├── login/
    │   │   └── page.tsx                       # /admin/login — Halaman Login Admin Terpisah
    │   └── (protected)/
    │       ├── layout.tsx                     # Guard server role === "ADMIN" + AdminMobileShell
    │       ├── page.tsx                       # /admin — Dashboard Admin
    │       ├── produk/
    │       │   ├── page.tsx                   # /admin/produk — Daftar Produk & Aksi Hapus
    │       │   ├── baru/page.tsx              # /admin/produk/baru — Tambah Produk
    │       │   └── [id]/edit/page.tsx         # /admin/produk/[id]/edit — Ubah Produk
    │       ├── pesanan/
    │       │   ├── page.tsx                   # /admin/pesanan — Daftar Semua Pesanan
    │       │   └── [id]/page.tsx              # /admin/pesanan/[id] — Detail & Ubah Status Pesanan
    │       └── pelanggan/
    │           └── page.tsx                   # /admin/pelanggan — Daftar Pelanggan & Jumlah Pesanan
    └── api/
        └── admin/
            ├── dashboard/route.ts             # GET
            ├── products/
            │   ├── route.ts                   # GET, POST
            │   └── [id]/route.ts              # PATCH, DELETE
            ├── orders/
            │   ├── route.ts                   # GET
            │   └── [id]/
            │       ├── route.ts               # GET
            │       └── status/route.ts        # PATCH
            └── customers/route.ts             # GET
```

### 2.2 Spesifikasi Upload & Keamanan Gambar (`src/lib/upload.ts` — `PRD-5`, `SEC-6`, `TBD-6`)
- **Tipe MIME diizinkan:** `image/jpeg`, `image/png`, `image/webp`. Jika di luar daftar -> kembalikan `415 INVALID_FILE_TYPE` (*"Format gambar harus JPG, PNG, atau WebP"*).
- **Ukuran maksimum:** `2 * 1024 * 1024` bytes (`2 MB`). Jika melebihi -> kembalikan `413 FILE_TOO_LARGE` (*"Ukuran gambar maksimal 2 MB"*).
- **Penamaan file aman:** Jangan gunakan nama file mentah dari user (cegah *path traversal*). Hasilkan nama baru `${crypto.randomUUID()}.${ext}` (`jpg` / `png` / `webp` diturunkan dari MIME tervalidasi).
- **Lokasi simpan & URL publik:** Pastikan direktori `process.env.UPLOAD_DIR || "public/uploads/products"` ada (`mkdir(..., { recursive: true })`), tulis file ke disk, dan simpan nilai `imageUrl` di tabel `Product` sebagai `/uploads/products/${filename}` (agar disajikan langsung oleh Next.js/Nginx sesuai Deployment Diagram).

### 2.3 Spesifikasi Seeding Admin (`prisma/seed.ts` — `AUTH-10`, `CO-7`, `SEC-1`)
- Gunakan `upsert` berdasarkan `email` agar idempoten saat dijalankan berulang (`npx prisma db seed`).
- Password di-hash dengan `bcrypt` (`saltRounds >= 10`) dan diambil dari environment variable (`ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`) dengan fallback development yang terdokumentasi di README, tanpa hardcode credential produksi.

### 2.4 Design System & Pemetaan Layar Figma Admin (*FrostBite & Snack — UI/UX Kit*)
Acuan visual resmi: [`Figma/Link Figma.md`](../Figma/Link%20Figma.md) dan [`Figma/All Ui Preview.jpg`](../Figma/All%20Ui%20Preview.jpg) (Bagian `00. Design System, Tokens & Komponen` serta `Layar 08`–`Layar 12`).

#### A. Palet Warna Back-Office Admin ("Food & Frost")
| Token | Hex | Kegunaan di CMS Admin |
|---|---|---|
| **Slate Dark** (Admin Surface) | `#0F172A` | Header Admin (`Back-Office Toko`), hero card `Total Pendapatan Toko`, header kartu transaksi, dan Bottom Navigation Bar Admin |
| **Frost Cyan** (Aksi Admin) | `#0284C7` | Avatar `ADM`, tombol CTA utama (`+ Tambah`, `Simpan Produk`, `Majukan Status`), tombol `Proses`, badge `DIPROSES` |
| **Snack Orange** | `#EA580C` | Harga produk pada daftar produk & detail pesanan |
| **Warm Amber** | `#F97316` | Indikator `"Menunggu Diproses"` pada dashboard & badge status `PENDING` |
| **Fresh Emerald** | `#16A34A` | Pill `Real-Time`, status `SELESAI`, banner informasi *"Proteksi Privasi (CUS-3)"* |
| **Chili Red** | `#DC2626` | Tombol `Hapus`, modal konfirmasi hapus berborder merah, tombol `Ya, Hapus Produk`, validasi error input, badge `0 (Habis)` |
| **Netral Surface & Border** | `#FFFFFF` / `#F8FAFC` / `#F1F5F9` / `#E2E8F0` / `#64748B` | Kartu konten putih, latar halaman, latar luar desktop, border kartu, teks sekunder |

#### B. Tipografi Wajib (`next/font/google`)
- **Plus Jakarta Sans:** Heading App (`20px Bold`) & Judul Kartu Produk (`14px SemiBold`).
- **Inter:** Label form, alamat pengiriman, sub-teks, dan pesan validasi (`12px–14px Regular`).
- **JetBrains Mono:** Seluruh angka metrik Rupiah (`Rp 8.450.000`, `Rp 42.000`, `Rp 134.000`), angka KPI besar, dan ID Pesanan (`#ORD-...`) dengan `tabular-nums`.

#### C. Shell & Bottom Navigation Bar Admin (Layar 08–12)
- **Container:** `max-w-[420px]` (dalam rentang `max-w-md` `420–480px`, `mx-auto min-h-dvh`), fungsional penuh di `360px`.
- **Header Gelap `#0F172A`:** Avatar bulat biru `#0284C7` bertuliskan `ADM`, judul *"Back-Office Toko"*, subtitle nama admin (`Pengelola Toko`), dan tombol **`Logout`** di kanan atas.
- **Bottom Nav Gelap `#0F172A` (4 Tab):** `Dashboard` (`/admin`), `Produk` (`/admin/produk`), `Transaksi` (`/admin/pesanan`), `Pelanggan` (`/admin/pelanggan`) — tab aktif disorot putih/Frost Cyan `#0284C7`.

#### D. Pemetaan Layar Figma Admin ke Route Next.js
| Layar Figma | Route Next.js | Ringkasan Komponen Visual Kunci (`All Ui Preview.jpg`) |
|---|---|---|
| **Login Admin** *(ekstensi tema Admin)* | `/admin/login` | Kartu login dalam shell `max-w-[420px]` bertema `#0F172A` + badge `ADM` + tombol `#0284C7` *"Masuk ke Back-Office Admin"*, tanpa tautan registrasi |
| **Layar 08** — Dashboard Ringkasan Admin | `/admin` | Hero card gelap `#0F172A` (*Total Pendapatan Toko*, pill hijau `Real-Time`, nominal besar `JetBrains Mono`, sub-label `totalNilaiSemuaPesanan`), 2 kartu metrik sejajar (*TOTAL PESANAN* + `"• X Menunggu Diproses"` & *PELANGGAN* + `"Akun Terdaftar"`), seksi *Pesanan Terbaru Masuk* + link *"Semua →"* + tombol cepat biru `Proses` / `Detail` |
| **Layar 09** — Manajemen Produk & Konfirmasi Hapus | `/admin/produk` | Header gelap + tombol biru `#0284C7` `+ Tambah`, kartu produk dengan thumbnail, nama, harga `JetBrains Mono` `#EA580C`, pill stok (`0 (Habis)` merah bila 0), tombol `Ubah` & tombol merah `Hapus`, serta modal/kartu konfirmasi berborder merah `#DC2626` (*"Konfirmasi Hapus Produk (SAF-2)"*, tombol `Batal` & `Ya, Hapus Produk` `#DC2626`) |
| **Layar 10** — Form Tambah / Ubah Produk | `/admin/produk/baru`, `/admin/produk/[id]/edit` | Header gelap `#0F172A` dengan tombol back `←`, dropzone upload kotak `border-dashed` (*"Klik untuk Unggah / Ganti Gambar"* + *"Format diizinkan: JPG, PNG, WebP • Maks. 2 MB"*), input *Nama Produk \**, grid 2 kolom *Harga IDR (≥ 0) \** (plus preview `= Rp XX.XXX` di bawah input) & *Stok (≥ 0) \** (validasi inline merah `#DC2626`), *Deskripsi Produk*, dan tombol 2 kolom `Batal` & `Simpan Produk` (`#0284C7`) |
| **Layar 11** — Manajemen Transaksi & Alur Status | `/admin/pesanan`, `/admin/pesanan/[id]` | Header gelap + pill amber *"X Pending"*, kartu transaksi dengan header `#0F172A` (ID `JetBrains Mono` + nama pelanggan + badge status), body putih berisi timestamp status (`TRX-5`), alamat lengkap, ringkasan item & total `JetBrains Mono`, teks alur status wajib, tombol biru full-width `#0284C7` *"Majukan Status ke: '[Status Berikutnya]' →"*, dan kotak peringatan kuning aturan `TRX-4` |
| **Layar 12** — Daftar Pelanggan Terdaftar | `/admin/pelanggan` | Header gelap + pill biru *"X Akun"*, banner info hijau lembut *"Proteksi Privasi (CUS-3)"*, daftar kartu pelanggan dengan avatar inisial bulat warna lembut, nama, email, *"Terdaftar: ..."*, dan pill biru muda kanan *"X Pesanan"* |

---

## 3. Peta Route & Aturan Proteksi Sesi Admin

| Route Halaman | Akses | Aturan Guard Server/Klien |
|---|---|---|
| `/admin/login` | Publik (Guest Admin) | Jika sudah login `ADMIN` -> redirect `/admin`. Jika sudah login `CUSTOMER` -> tampilkan notice atau arahkan ke `/`. |
| `/admin` | `ADMIN` (`DSH-5`) | Belum login -> redirect `/admin/login?next=/admin`. Login sebagai `CUSTOMER` -> redirect `/`. |
| `/admin/produk` | `ADMIN` (`PRD-6`) | Guard sama (`ADMIN` only). |
| `/admin/produk/baru` | `ADMIN` (`PRD-6`) | Guard sama (`ADMIN` only). |
| `/admin/produk/[id]/edit` | `ADMIN` (`PRD-6`) | Guard sama; jika ID produk tidak ada di database -> tampilkan halaman 404 admin. |
| `/admin/pesanan` | `ADMIN` (`TRX-6`) | Guard sama (`ADMIN` only). |
| `/admin/pesanan/[id]` | `ADMIN` (`TRX-6`) | Guard sama; jika ID pesanan tidak ada -> tampilkan halaman 404 admin. |
| `/admin/pelanggan` | `ADMIN` (`CUS-4`) | Guard sama (`ADMIN` only). |

> **Catatan Penting `/admin/login`:** Karena endpoint backend tetap menggunakan `POST /api/auth/login` bersama (`SD-02`), setelah `200 OK` halaman `/admin/login` wajib memeriksa `data.user.role`:
> - Jika `data.user.role === "ADMIN"` -> arahkan ke `?next` (jika diawali `/admin`) atau `/admin`.
> - Jika `data.user.role !== "ADMIN"` (misalnya akun `CUSTOMER` mencoba login di `/admin/login`) -> langsung panggil `POST /api/auth/logout` untuk membersihkan cookie sesi lalu tampilkan pesan error *"Akun ini tidak memiliki hak akses Admin"*.

---

## 4. Diagram Alur & State Machine (Mermaid)

### 4.1 Alur Operasional CMS Admin
```mermaid
flowchart TD
    A["Buka /admin/login"] --> B["Submit Email & Password (POST /api/auth/login)"]
    B --> C{"Valid & role == ADMIN?"}
    C -->|Salah| D["Alert: Email atau kata sandi salah"]
    C -->|Role CUSTOMER| E["Auto POST /api/auth/logout + Alert Bukan Admin"]
    C -->|ADMIN| F["Redirect ke Dashboard /admin (GET /api/admin/dashboard)"]
    F --> G{"Pilih Menu Bottom Nav Admin"}
    G -->|Produk| H["/admin/produk -> Tambah / Ubah / Hapus Produk"]
    G -->|Pesanan| I["/admin/pesanan -> Detail -> Majukan Status Satu Arah"]
    G -->|Pelanggan| J["/admin/pelanggan -> Daftar Pelanggan & Jumlah Pesanan"]
    G -->|Logout| K["POST /api/auth/logout -> Redirect /admin/login"]
```

### 4.2 State Machine Status Pesanan Satu Arah (`BR-2`, `BR-3`, `TRX-3`, `TRX-4`)
```mermaid
stateDiagram-v2
    [*] --> PENDING: Checkout Customer (CHK-4)
    PENDING --> DIPROSES: Admin memproses pesanan
    DIPROSES --> DIKIRIM: Admin mengirim pesanan
    DIKIRIM --> SELESAI: Admin menyelesaikan pesanan
    SELESAI --> [*]: Status final (tidak dapat diubah)
```

### 4.3 Alur Penghapusan Produk (`SD-24`, `PRD-4`, `SAF-2`, `TBD-5`)
```mermaid
flowchart TD
    D1["Admin Klik Hapus Produk"] --> D2["Modal Konfirmasi Eksplisit (SAF-2)"]
    D2 -->|Batal| D3["Tutup Modal"]
    D2 -->|Konfirmasi| D4["DELETE /api/admin/products/:id"]
    D4 --> D5["Hapus CartItem Terkait Product"]
    D5 --> D6{"Produk Dirujuk OrderItem?"}
    D6 -->|Ya| D7["SOFT_DELETE: Set deletedAt = now()"]
    D6 -->|Tidak| D8["HARD_DELETE: Hapus Baris Product Permanen"]
```

---

## 5. Spesifikasi Fungsional Rinci

### Modul 1 — Autentikasi & Guard Admin
- **Traceability:** `SD-02`, `SD-03` | `AUTH-4` s.d. `AUTH-10`, `SEC-1`, `SEC-4`, `SEC-5`, `UI-7`.
- **Endpoint & DTO (`types.ts`):**
  - `POST /api/auth/login`: `LoginRequest` -> `ApiSuccess<LoginResponseData>` (`200`)
  - `POST /api/auth/logout`: -> `ApiSuccess<null>` (`200`) + hapus cookie `session`
  - `GET /api/auth/me`: -> `ApiSuccess<MeResponseData>` (`200`)
- **Aturan UI (`/admin/login` & Header Admin — Mengacu Shell Admin Layar 08–12):**
  - Halaman `/admin/login` dalam `max-w-[420px]` / `max-w-md` bertema `#0F172A` + badge `ADM` menampilkan judul *"Login Admin Toko"*, input `email`, input `password`, tombol `#0284C7` *"Masuk ke Back-Office Admin"*, tanpa tautan registrasi (`AUTH-10`).
  - Header `#0F172A` pada seluruh halaman `/admin/*` menampilkan avatar `ADM`, judul *"Back-Office Toko"*, nama admin, serta tombol **"Logout"** yang memanggil `POST /api/auth/logout` lalu me-redirect ke `/admin/login`.
- **Error Code Handling:**
  - `400 VALIDATION_ERROR`: tampilkan pesan di bawah field input.
  - `401 UNAUTHORIZED`: *"Email atau kata sandi salah"*.
  - `403 FORBIDDEN` (pada panggilan API `/api/admin/*` jika cookie milik `CUSTOMER`): redirect ke `/` atau tampilkan pesan akses ditolak.
- **Acceptance Criteria:**
  - Mengakses `/admin`, `/admin/produk`, `/admin/pesanan`, atau `/admin/pelanggan` tanpa login otomatis me-redirect ke `/admin/login`.
  - Akun `CUSTOMER` yang memanggil endpoint `GET /api/admin/*` langsung ditolak server dengan `403 FORBIDDEN` (`SEC-5`, `BR-7`).

---

### Modul 2 — Dashboard Admin
- **Traceability:** `SD-16`, `SD-17`, `SD-18`, `SD-19`, `SD-20` | `DSH-1` s.d. `DSH-5`, `TBD-4`, `UI-3`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/admin/dashboard?recentLimit=5`: `AdminDashboardQuery` -> `ApiSuccess<DashboardSummaryDTO>`
- **Aturan UI (`/admin` — Mengacu Figma Layar 08):**
  - **Hero Card Gelap (`#0F172A`) — Total Pendapatan Toko:** Menampilkan pill hijau `#16A34A` `Real-Time`, nominal besar `JetBrains Mono` putih (`totalPendapatan`), dan sub-label *"Total seluruh pesanan: Rp ..."* dari `totalNilaiSemuaPesanan` (`TBD-4`).
  - **2 Kartu Metrik Sejajar (`grid-cols-2 gap-3`):**
    1. **TOTAL PESANAN** (`totalPesanan` dalam `JetBrains Mono`) + indikator amber `#F97316` `"• X Menunggu Diproses"` (`pesananPerStatus.PENDING`, plus breakdown status `DIPROSES`, `DIKIRIM`, `SELESAI`).
    2. **PELANGGAN** (`totalPelanggan` dalam `JetBrains Mono`) + sub-teks *"Akun Terdaftar"*.
  - **Daftar Pesanan Terbaru Masuk (`pesananTerbaru`, default 5, max 10 — `DSH-4`):**
    - Judul seksi + tautan *"Semua →"* ke `/admin/pesanan`.
    - Setiap kartu memuat: ID pesanan (`JetBrains Mono`), nama pelanggan (`customer.nama`), waktu relatif/tanggal, total harga `JetBrains Mono`, badge `status`, dan tombol cepat biru `#0284C7` (`Proses` jika `PENDING`, atau `Detail`) ke `/admin/pesanan/[id]`.
- **Logika Server:**
  - `totalPendapatan`: `aggregate._sum.total` untuk `Order` dengan `status: "SELESAI"`.
  - `totalNilaiSemuaPesanan`: `aggregate._sum.total` untuk seluruh `Order`.
  - `totalPelanggan`: `count` pada `User` dengan `role: "CUSTOMER"`.
  - `pesananTerbaru`: `findMany` `take: recentLimit` (`1..10`), `orderBy: { createdAt: "desc" }`.
- **Acceptance Criteria:**
  - Saat ada pesanan baru dibuat oleh Customer dengan status `PENDING`, `totalPesanan` dan `pesananPerStatus.PENDING` bertambah 1 dan pesanan muncul di urutan teratas `pesananTerbaru`; `totalPendapatan` baru bertambah ketika Admin mengubah status pesanan menjadi `SELESAI`.

---

### Modul 3 — Manajemen Produk
- **Traceability:** `SD-21`, `SD-22`, `SD-23`, `SD-24` | `PRD-1` s.d. `PRD-6`, `TBD-5`, `TBD-6`, `SAF-2`, `SEC-6`, `BR-5`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/admin/products?q=&includeDeleted=false&page=1&limit=20`: `ListAdminProductsQuery` -> `ApiSuccess<AdminProductDTO[]>` + `PaginationMeta`
  - `POST /api/admin/products`: `CreateAdminProductPayload` (`multipart/form-data`) -> `ApiSuccess<AdminProductDTO>` (`201`)
  - `PATCH /api/admin/products/:id`: `UpdateAdminProductPayload` (`multipart/form-data` atau `application/json`) -> `ApiSuccess<AdminProductDTO>` (`200`)
  - `DELETE /api/admin/products/:id`: -> `ApiSuccess<DeleteAdminProductResponseData>` (`200`)
- **Aturan UI & Komponen (Mengacu Figma Layar 09 & Layar 10):**
  1. **Halaman Daftar Produk (`/admin/produk` — `Layar 09`, `SD-21`):**
     - Search bar `?q=`, toggle *"Tampilkan Produk Terhapus"* (`includeDeleted=true`), tombol utama `#0284C7` **"+ Tambah"** (`/admin/produk/baru`).
     - Daftar kartu produk menampilkan **semua produk aktif termasuk `stok === 0`** (`PRD-2`): thumbnail, nama (`Plus Jakarta Sans 14px SemiBold`), harga `JetBrains Mono` `#EA580C`, pill stok (merah `#DC2626` jika `0 (Habis)`), badge *"Terhapus"* jika `deletedAt !== null`, tombol **Ubah** (`/admin/produk/[id]/edit`), dan tombol merah **Hapus**.
  2. **Halaman Tambah Produk (`/admin/produk/baru` — `Layar 10`, `SD-22`):**
     - Header gelap `#0F172A` dengan tombol back `←`.
     - Dropzone upload gambar kotak `border-dashed`: *"Klik untuk Unggah / Ganti Gambar"* + *"Format diizinkan: JPG, PNG, WebP • Maks. 2 MB"* (accept `.jpg,.jpeg,.png,.webp`, preview gambar di klien sebelum submit).
     - Field: `nama` (wajib), grid 2 kolom `harga` (input angka integer `>= 0` + preview `= Rp XX.XXX` di bawahnya) dan `stok` (input angka integer `>= 0` dengan pesan validasi merah `#DC2626` bila `< 0`), serta `deskripsi` (textarea).
     - Tombol aksi 2 kolom: **Batal** & **Simpan Produk** (`#0284C7`).
     - Validasi klien + server: `harga >= 0`, `stok >= 0`, tipe & ukuran file maks `2 MB` (`PRD-5`).
  3. **Halaman Ubah Produk (`/admin/produk/[id]/edit` — `Layar 10`, `SD-23`):**
     - Menggunakan form yang sama dengan `Layar 10` (pre-fill data produk dari server); input `image` bersifat **opsional** (tampilkan gambar saat ini; jika tidak memilih file baru, kirim `application/json` atau `multipart/form-data` tanpa mengganti `imageUrl`).
  4. **Modal Konfirmasi Hapus (`DeleteProductDialog` — `Layar 09`, `SD-24`, `SAF-2`):**
     - Kartu/modal konfirmasi berborder merah `#DC2626` bertajuk **"Konfirmasi Hapus Produk (SAF-2)"**: *"Apakah Anda yakin ingin menghapus '[Nama Produk]'? Produk yang sudah dirujuk oleh pesanan lama akan di-soft-delete agar riwayat pesanan pelanggan tetap terjaga."*
     - Tombol **Batal** & **Ya, Hapus Produk** (`#DC2626`). Setelah sukses, tampilkan toast sesuai `data.deleteType`: *"Produk diarsipkan (soft-delete)"* atau *"Produk dihapus permanen"*.
- **Error Code Handling:**
  - `400 VALIDATION_ERROR`: tampilkan pesan di bawah field `nama`, `harga`, `stok`, atau `image` (`UI-5`).
  - `413 FILE_TOO_LARGE`: *"Ukuran gambar melebihi batas maksimal 2 MB"*.
  - `415 INVALID_FILE_TYPE`: *"Format file tidak didukung. Gunakan JPG, PNG, atau WebP"*.
  - `404 NOT_FOUND`: produk tidak ditemukan.
- **Edge Cases:**
  - **Edit harga produk (`BR-5`):** Mengubah `harga` produk di `/admin/produk/[id]/edit` hanya memperbarui tabel `Product`; `OrderItem.hargaSatuan` dan `Order.total` pada pesanan lama tidak boleh berubah.
  - **Hapus produk yang ada di keranjang pelanggan (`SD-24`):** Endpoint `DELETE` wajib menghapus semua `CartItem` yang merujuk produk tersebut dalam transaksi yang sama agar tidak terjadi error saat pelanggan membuka keranjang.
- **Acceptance Criteria:**
  - Admin dapat membuat produk baru dengan gambar PNG/JPG/WebP <= 2 MB (`201`), menolaknya jika file > 2 MB (`413`) atau berformat PDF (`415`).
  - Produk berstok `0` tetap muncul di `/admin/produk` (`PRD-2`).
  - Produk yang pernah muncul di `OrderItem` menghasilkan `deleteType: "SOFT_DELETE"` dan `deletedAt !== null`, sedangkan produk yang belum pernah dipesan menghasilkan `deleteType: "HARD_DELETE"`.

---

### Modul 4 — Manajemen Transaksi
- **Traceability:** `SD-25`, `SD-26`, `SD-27` | `TRX-1` s.d. `TRX-6`, `BR-2`, `BR-3`, `BR-5`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/admin/orders?status=&q=&page=1&limit=20`: `ListAdminOrdersQuery` -> `ApiSuccess<AdminOrderSummaryDTO[]>` + `PaginationMeta`
  - `GET /api/admin/orders/:id`: -> `ApiSuccess<AdminOrderDetailDTO>`
  - `PATCH /api/admin/orders/:id/status`: `UpdateOrderStatusRequest` -> `ApiSuccess<AdminOrderDetailDTO>`
- **Aturan UI & Komponen (Mengacu Figma Layar 11):**
  1. **Halaman Daftar Pesanan (`/admin/pesanan` — `Layar 11`, `SD-25`):**
     - Header gelap `#0F172A` menampilkan pill amber *"X Pending"* sebagai indikator antrean pesanan baru.
     - Search bar `?q=` (cari ID pesanan, nama pelanggan, atau email) + tab/chip filter status (*Semua*, `PENDING`, `DIPROSES`, `DIKIRIM`, `SELESAI`).
     - Daftar kartu urut terbaru lebih dulu (`createdAt DESC` — `TRX-1`) dengan header kartu gelap `#0F172A` (ID `JetBrains Mono` + nama pelanggan `customer.nama` + badge `status`) dan body putih berisi tanggal, jumlah item, total `JetBrains Mono`, serta tombol cepat/tautan ke `/admin/pesanan/[id]`.
  2. **Halaman Detail & Ubah Status (`/admin/pesanan/[id]` — `Layar 11`, `SD-26`, `SD-27`):**
     - Header kartu gelap `#0F172A` (ID `JetBrains Mono`, `customer.nama`, `customer.email`, badge `status`).
     - Info stempel waktu status (`TRX-5`, `updatedAt`), kartu alamat pengiriman (`alamat.namaPenerima`, `alamat.telepon`, `alamat.alamatLengkap`), daftar item pesanan (`namaProduk`, `hargaSatuan` IDR, `qty`, `subtotal`), dan `total` `JetBrains Mono` (`TRX-2`).
     - Teks pengingat alur status wajib: `Pending -> Diproses -> Dikirim -> Selesai`.
     - **Kontrol Status (`OrderStatusControl`):** Menggunakan `data.nextAllowedStatus` (dan `ORDER_STATUS_FLOW`) untuk menampilkan **hanya 1 tombol aksi full-width `#0284C7`** tahap berikutnya yang valid:
       - Bila `status === "PENDING"` -> tombol **"Majukan Status ke: 'Diproses' →"** (mengirim `{ status: "DIPROSES" }`)
       - Bila `status === "DIPROSES"` -> tombol **"Majukan Status ke: 'Dikirim' →"** (mengirim `{ status: "DIKIRIM" }`)
       - Bila `status === "DIKIRIM"` -> tombol **"Majukan Status ke: 'Selesai' →"** (mengirim `{ status: "SELESAI" }`)
       - Bila `status === "SELESAI"` (`nextAllowedStatus === null`) -> tampilkan badge hijau `#16A34A` *"Pesanan Selesai"* tanpa tombol ubah status.
     - Kotak peringatan kuning di bawah tombol: *"Aturan TRX-4: Transisi melompat atau mundur ditolak otomatis oleh server."*
     - Tombol disabled + spinner selama request berlangsung untuk mencegah klik ganda.
- **Logika Server:**
  - `PATCH /api/admin/orders/:id/status` memvalidasi `ORDER_STATUS_FLOW[order.status] === body.status`. Jika tidak cocok (lompat seperti `PENDING -> SELESAI`, atau mundur seperti `DIKIRIM -> DIPROSES`, atau sudah `SELESAI`) -> kembalikan `422 INVALID_STATUS_TRANSITION` beserta `details: { currentStatus, requestedStatus, allowedNextStatus }` (`TRX-4`).
  - Pembaruan status otomatis memperbarui kolom `updatedAt` sebagai stempel waktu perubahan status (`TRX-5`).
- **Acceptance Criteria:**
  - Admin dapat memajukan pesanan `PENDING -> DIPROSES -> DIKIRIM -> SELESAI` secara bertahap dan `updatedAt` tercatat terbaru setiap langkah.
  - Request langsung ke API dengan transisi ilegal (mis. `PENDING` ke `SELESAI`) ditolak dengan `422 INVALID_STATUS_TRANSITION`.

---

### Modul 5 — Manajemen Pelanggan
- **Traceability:** `SD-28`, `SD-29` | `CUS-1` s.d. `CUS-4`.
- **Endpoint & DTO (`types.ts`):**
  - `GET /api/admin/customers?q=&page=1&limit=20`: `ListAdminCustomersQuery` -> `ApiSuccess<AdminCustomerDTO[]>` + `PaginationMeta`
- **Aturan UI (`/admin/pelanggan` — Mengacu Figma Layar 12):**
  - Header gelap `#0F172A` menampilkan judul *"Daftar Pelanggan (CUS-1)"* + pill biru *"X Akun"*.
  - Banner informasi hijau lembut (`bg-emerald-50 border-emerald-200`) di bawah search bar: *"Proteksi Privasi (CUS-3): Kata sandi atau hash bcrypt pelanggan tidak pernah disertakan pada query maupun tampilan Admin."*
  - Search bar `?q=` (cari nama atau email pelanggan).
  - Daftar kartu pelanggan menampilkan (`CUS-1`, `CUS-2`): avatar inisial bulat 2 huruf warna lembut, `nama`, `email`, *"Terdaftar: [tanggal]"* (`createdAt` terformat Bahasa Indonesia), dan pill biru muda di kanan bertuliskan **`"${jumlahPesanan} Pesanan"`**.
  - Empty state: *"Belum ada pelanggan terdaftar"* atau *"Pelanggan tidak ditemukan"*.
- **Logika Server & Keamanan (`CUS-3`):**
  - Query Prisma wajib memfilter `where: { role: "CUSTOMER" }` dan menggunakan `select` eksplisit: `id`, `nama`, `email`, `role`, `createdAt`, `_count: { select: { orders: true } }` — **tanpa pernah memilih `passwordHash`**.
- **Acceptance Criteria:**
  - Daftar menampilkan seluruh akun `CUSTOMER` beserta `jumlahPesanan` akurat (termasuk `0` bagi yang belum pernah checkout), dan akun `ADMIN` tidak ikut tampil.
  - Payload JSON `/api/admin/customers` dan HTML halaman `/admin/pelanggan` dipastikan tidak mengandung properti atau teks `passwordHash`.

---

## 6. Kebutuhan Non-Fungsional, Keamanan & Deployment

| Kode | Ketentuan Implementasi |
|---|---|
| **SEC-1..SEC-5** | Password di-hash `bcrypt`, query Prisma terparameterisasi, validasi input server + escaping React JSX, cookie `session` `HttpOnly` + `Secure` di produksi, dan pemeriksaan `role === "ADMIN"` di server pada setiap halaman & API `/api/admin/*`. |
| **SEC-6** | Upload gambar produk wajib validasi tipe MIME (`JPG/PNG/WebP`) dan ukuran (`<= 2 MB`) sebelum menulis ke disk. |
| **SAF-2** | Penghapusan produk wajib menampilkan konfirmasi eksplisit di UI sebelum mengeksekusi `DELETE`. |
| **Error Fallback** | Kesalahan server tak terduga pada seluruh Route Handler `/api/admin/*` wajib ditangani `try/catch` dan mengembalikan `500 INTERNAL_ERROR` tanpa membocorkan stack trace. |
| **SQA-3..SQA-5** | Konvensi Next.js App Router, akses database terpusat lewat Prisma, konfigurasi lewat `.env`, dan operasi hapus/update konsisten secara transaksional. |
| **OR-1..OR-3** | Skema Prisma sesuai Class Diagram, harga dalam IDR, tidak ada secret yang di-commit ke Git; mengikuti Deployment Diagram (Node.js 20 LTS, Nginx reverse proxy, MySQL 8.0, `public/`). |

---

## 7. Urutan Implementasi AI Agent & Checklist UAT (Track 3)

### 7.1 Urutan Implementasi Track 3
1. Pastikan pondasi Track 1 (`prisma/schema.prisma`, `src/types/api.ts`, `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/api-response.ts`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`) sudah tersedia, plus `prisma/seed.ts` untuk akun `ADMIN`.
2. Implementasi `src/lib/upload.ts` untuk penyimpanan gambar produk aman ke `public/uploads/products/`.
3. Implementasi 9 Route Handler `/api/admin/*` (`dashboard`, `products`, `products/[id]`, `orders`, `orders/[id]`, `orders/[id]/status`, `customers`).
4. Implementasi UI mobile-first `max-w-md`: `/admin/login`, `AdminMobileShell`, `/admin`, `/admin/produk*`, `/admin/pesanan*`, `/admin/pelanggan`.

### 7.2 Checklist Verifikasi / UAT CMS Admin
- [ ] **Kepatuhan Design System Figma (`Figma/All Ui Preview.jpg`):** Tema gelap `#0F172A` + `#0284C7`, warna aksen `#EA580C`/`#F97316`/`#16A34A`/`#DC2626`, font `Plus Jakarta Sans` + `Inter` + `JetBrains Mono`, identitas `ADM` *Back-Office Toko*, dan tata letak **Layar 08–12** sesuai desain.
- [ ] Seluruh halaman `/admin/*` dan `/admin/login` tampil rapi dalam container `max-w-[420px]` / `max-w-md` (`420–480px`) di desktop dan bebas overflow pada `360px` (`AGENT.md`).
- [ ] Login Admin terpisah di `/admin/login` berhasil untuk `ADMIN` (`-> /admin`) dan menolak akun `CUSTOMER`.
- [ ] Akses langsung ke `/admin/*` tanpa login me-redirect ke `/admin/login`; akses dengan akun `CUSTOMER` me-redirect ke `/` dan API mengembalikan `403 FORBIDDEN`.
- [ ] Dashboard (`Layar 08`) menampilkan `totalPendapatan`, `totalNilaiSemuaPesanan`, `totalPesanan`, `totalPelanggan`, `pesananPerStatus`, dan `pesananTerbaru`.
- [ ] CRUD Produk (`Layar 09–10`) berfungsi lengkap termasuk validasi gambar (`<= 2 MB`, JPG/PNG/WebP), produk stok `0` tetap tampil, dan `DELETE` membedakan `SOFT_DELETE` vs `HARD_DELETE` dengan modal konfirmasi berborder merah (`SAF-2`, `SD-24`).
- [ ] Manajemen Transaksi (`Layar 11`) hanya mengizinkan transisi `PENDING -> DIPROSES -> DIKIRIM -> SELESAI`, mencatat `updatedAt`, dan menolak transisi ilegal (`422`).
- [ ] Daftar Pelanggan (`Layar 12`) menampilkan `jumlahPesanan` secara akurat beserta banner privasi `CUS-3` tanpa pernah mengekspos `passwordHash`.
