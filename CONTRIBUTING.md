# Panduan Kontribusi & Alur Kerja Git — Kelompok 3

Dokumen ini mengatur alur kerja sama Git bagi seluruh anggota **Kelompok 3** (dan AI coding agent yang membantu pengembangan) pada repositori **Aplikasi Web E-Commerce Frozen Food & Snack** (`BangKoy/Kelompok_3`).

Acuan proyek terkait:
- [`AGENT.md`](./AGENT.md) — Ringkasan prompt proyek & tech stack
- [`api-contract/API-CONTRACT.md`](./api-contract/API-CONTRACT.md) — Kontrak 22 endpoint API & pembagian 3 track paralel
- [`prd/PRD-ECOMMERCE-CUSTOMER.md`](./prd/PRD-ECOMMERCE-CUSTOMER.md) — PRD Storefront Pelanggan (Track 1 & Track 2)
- [`prd/PRD-CMS-ADMIN.md`](./prd/PRD-CMS-ADMIN.md) — PRD CMS / Back-Office Admin (Track 3)

---

## 1. Aturan Emas Kerja Sama Git

1. **Dilarang `commit` atau `push` langsung ke branch `main`.** Branch `main` adalah sumber kode stabil dan hanya boleh diperbarui lewat **Pull Request (PR)**.
2. **Wajib `pull` branch `main` terbaru terlebih dahulu** sebelum membuat branch fitur baru, agar pekerjaan selalu dimulai dari kondisi kode terkini.
3. **Satu fitur / satu perbaikan = satu branch fitur terpisah** yang dibuat dari branch `main`.
4. **Setelah development selesai, `push` ke branch fitur** (bukan ke `main`), lalu buat **Pull Request ke branch `main`** untuk direview sebelum di-merge.
5. **Dilarang keras meng-commit file sensitif** seperti `.env`, `.env.local`, kredensial MySQL, atau `SESSION_SECRET` (sesuai aturan keamanan SRS `OR-3`).

---

## 2. Diagram Alur Kerja Git

```mermaid
flowchart LR
    A["1. Checkout & Pull main"] --> B["2. Buat Branch Fitur dari main"]
    B --> C["3. Development & Commit"]
    C --> D["4. Push ke Branch Fitur"]
    D --> E["5. Buat Pull Request ke main"]
    E --> F["6. Review & Merge ke main"]
    F --> G["7. Hapus Branch Fitur & Pull main Ulang"]
```

---

## 3. Langkah Kerja Step-by-Step

### Langkah 1 — Pastikan berada di `main` dan lakukan `pull`
Sebelum mulai mengerjakan fitur atau tugas baru, ambil pembaruan terbaru dari `origin/main`:

```bash
git checkout main
git pull origin main
```

### Langkah 2 — Buat branch fitur baru dari `main`
Buat dan langsung pindah ke branch fitur baru:

```bash
git checkout -b feat/<nama-fitur>
```

Contoh sesuai pembagian track Kelompok 3:
- `git checkout -b feat/track-1-auth-catalog`
- `git checkout -b feat/track-2-cart-checkout`
- `git checkout -b feat/track-3-admin-products`

### Langkah 3 — Lakukan development dan `commit` perubahan
Kerjakan perubahan hanya pada ruang lingkup fitur Anda, periksa file yang berubah, lalu commit secara rapi:

```bash
git status
git add <file-yang-diubah>
git commit -m "feat(cart): tambah endpoint keranjang dan validasi stok"
```

> **Tip:** Pastikan `git status` tidak menyertakan file `.env`, `node_modules/`, atau file sementara sebelum menjalankan `git add`.

### Langkah 4 — `Push` ke branch fitur di remote
Setelah development dan verifikasi lokal selesai, kirim branch fitur ke GitHub:

```bash
git push -u origin feat/<nama-fitur>
```

Jika nanti ada commit tambahan pada branch yang sama, cukup jalankan:

```bash
git push
```

### Langkah 5 — Buat Pull Request (PR) ke branch `main`
1. Buka repositori GitHub (`BangKoy/Kelompok_3`), lalu klik **Compare & pull request** (atau tab **Pull requests → New pull request**).
2. Pastikan pengaturan branch benar:
   - **Base branch:** `main`
   - **Compare branch:** `feat/<nama-fitur>`
3. Isi deskripsi PR menggunakan template pada Bagian 5 di bawah.
4. Minta minimal 1 anggota tim lain untuk meninjau perubahan (*code review*).
5. Setelah disetujui dan tidak ada konflik, lakukan **Merge pull request** ke `main`, lalu hapus branch fitur di GitHub (**Delete branch**) dan bersihkan lokal:

```bash
git checkout main
git pull origin main
git branch -d feat/<nama-fitur>
```

### Langkah 6 — Sinkronisasi jika `main` berubah saat sedang development
Jika ada anggota lain yang sudah merge PR ke `main` sementara Anda masih bekerja di branch fitur, sinkronkan branch fitur Anda dengan `main` terbaru agar meminimalkan konflik saat PR:

```bash
git fetch origin
git merge origin/main
```

Jika muncul *merge conflict*:
1. Buka file yang bertanda konflik, selesaikan dengan mempertahankan perubahan yang benar dari kedua sisi.
2. Jalankan ulang test / build untuk memastikan aplikasi tetap berjalan normal.
3. Simpan resolusi konflik dan push ulang ke branch fitur:

```bash
git add <file-terdampak>
git commit -m "chore: sinkronkan branch fitur dengan main"
git push
```

---

## 4. Konvensi Penamaan Branch & Pesan Commit

### 4.1 Penamaan Branch
Gunakan format `<tipe>/<deskripsi-singkat-kebab-case>`:

| Prefix | Kegunaan | Contoh |
|---|---|---|
| `feat/` | Fitur baru atau track pengerjaan baru | `feat/track-1-auth-catalog`, `feat/checkout-page` |
| `fix/` | Perbaikan bug | `fix/cart-stock-validation` |
| `docs/` | Pembaruan dokumentasi, PRD, kontrak API | `docs/update-api-contract` |
| `refactor/` | Perapihan kode tanpa mengubah perilaku | `refactor/prisma-order-helper` |
| `chore/` | Konfigurasi proyek, dependensi, setup Prisma | `chore/init-nextjs-prisma` |

### 4.2 Format Pesan Commit (Conventional Commits)
Gunakan format: `<tipe>(<scope-opsional>): <ringkasan-singkat>`

| Contoh Baik | Contoh Kurang Jelas (Hindari) |
|---|---|
| `feat(auth): tambah endpoint register dan login cookie` | `update` |
| `feat(admin): buat halaman daftar dan tambah produk` | `wip` |
| `fix(checkout): rollback transaksi saat stok tidak cukup` | `benerin bug` |
| `docs(git): tambah panduan kontribusi di CONTRIBUTING.md` | `edit file` |

---

## 5. Template & Checklist Pull Request

### 5.1 Template Deskripsi PR
```markdown
## Ringkasan Perubahan
- Jelaskan fitur atau perbaikan yang dibuat.

## Referensi Dokumen
- Track / Modul: (mis. Track 2 — Keranjang & Checkout)
- PRD / API Contract: (mis. `SD-07` s.d. `SD-13`, `POST /api/orders`)

## Cara Menguji
1. Langkah pengujian yang sudah dijalankan di lokal.
2. Hasil build / lint / test.

## Checklist
- [ ] Branch dibuat dari `main` terbaru (`git pull origin main`).
- [ ] Tidak ada file `.env`, secret, atau data sensitif yang ter-commit.
- [ ] Nama field, enum, dan format response mengikuti `api-contract/types.ts` & `api-contract/openapi.yaml`.
- [ ] Sudah diuji di viewport mobile (`360px` – `max-w-md` / `448px`).
```

### 5.2 Koordinasi Khusus File Bersama
Agar kerja paralel Track 1, Track 2, dan Track 3 tidak saling menimpa:
1. **`prisma/schema.prisma`, `src/lib/auth.ts`, `src/lib/api-response.ts`, dan `src/types/api.ts`** menjadi fondasi awal (Track 1) yang sebaiknya masuk ke `main` paling dulu lewat PR pertama.
2. **Perubahan pada `api-contract/` atau `prisma/schema.prisma`** oleh anggota mana pun wajib dikomunikasikan ke grup sebelum PR di-merge, agar anggota lain segera melakukan `git pull origin main` dan menyinkronkan branch fiturnya.
