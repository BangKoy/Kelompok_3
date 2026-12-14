# Dokumen Pengujian Aplikasi — FrostBite & Snack

**Kelompok 3 · Storefront Pelanggan dan CMS Admin**

Dokumen ini menghubungkan kebutuhan proyek dengan skenario uji, hasil yang diharapkan, dan file sumber yang mengimplementasikannya. Cakupan meliputi alur pelanggan dari katalog sampai riwayat pesanan serta alur Admin dari login sampai pengelolaan pesanan.

**Acuan:** [PRD Storefront](../prd/PRD-ECOMMERCE-CUSTOMER.md#72-checklist-verifikasi--uat-storefront), [PRD CMS Admin](../prd/PRD-CMS-ADMIN.md#72-checklist-verifikasi--uat-cms-admin), [kontrak API](../api-contract/API-CONTRACT.md), dan [desain Figma layar 01–12](../Figma/All%20Ui%20Preview.jpg).

## 1. Persiapan

1. Gunakan Node.js **20.x terbaru di seri tersebut** agar setara dengan CI, npm, dan MySQL **8.0**. Dari root repo, jalankan `cd web` lalu `npm ci`.
2. Buat database MySQL khusus uji dengan nama berakhiran `_test`, misalnya `frostbite_test`. Jika `.env` belum ada, salin `.env.example` ke `.env`. Arahkan `DATABASE_URL` ke database uji, isi `SESSION_SECRET` dengan nilai acak, dan set `ADMIN_SEED_EMAIL` serta `ADMIN_SEED_PASSWORD`. Untuk pengujian lokal, biarkan `NEXT_PUBLIC_API_BASE_URL` kosong dan gunakan `UPLOAD_DIR=public/uploads/products`.
3. Dari `web/`, jalankan:

   ```bash
   npm run db:push
   npm run db:seed
   npm run dev -- --webpack
   ```

   `db:push` juga membangkitkan Prisma Client. Jalankan seed dalam mode development agar akun pelanggan dan produk contoh dibuat. Seed dapat mengembalikan harga dan stok produk demo ke nilai awal; gunakan untuk menyiapkan database uji.

4. Pastikan [`/api/health`](http://localhost:3000/api/health) merespons `200`. Buka [storefront](http://localhost:3000/) sebagai pelanggan demo (`rani@mail.com` / `rahasia123`) atau daftar akun baru. Buka [login Admin](http://localhost:3000/admin/login) dengan kredensial dari `.env`. Gunakan profil browser atau jendela privat terpisah karena kedua peran memakai cookie sesi yang sama.

## 2. Skenario UAT manual

Jalankan pada database uji. Gunakan produk percobaan untuk perubahan harga, stok, dan penghapusan. Catat hasil aktual setiap skenario di bagian 5.

| ID / Acuan | Langkah uji | Hasil yang diharapkan |
|---|---|---|
| `CUS-01` · AUTH | Daftar pelanggan baru. Coba daftar lagi dengan email sama. Logout, coba login dengan sandi salah, lalu login dengan sandi benar. Buka `/keranjang` tanpa sesi. | Akun baru masuk sebagai `CUSTOMER`; duplikat ditolak `409`; sandi salah menghasilkan `401` dengan pesan generik. Logout mengakhiri sesi dan halaman terproteksi mengarahkan ke login. |
| `CUS-02` · CAT | Buka katalog tanpa login, cari `nugget`, aktifkan filter stok, lalu buka detail produk. Periksa satu produk stok 0. | Hasil pencarian sesuai kata kunci, detail memuat foto dan harga, produk stok 0 tetap tampil tanpa filter stok dan tidak bisa ditambahkan. |
| `CUS-03` · CART | Tambah produk yang sama dua kali. Ubah qty, coba melebihi stok, lalu logout dan login lagi. Coba pengurangan ke 0 dan tombol hapus. | Satu baris untuk produk yang sama; qty dan total tepat. Jumlah di atas stok ditolak, isi keranjang tetap tersimpan lintas sesi, dan qty 0 atau tombol hapus menghilangkan baris terkait. |
| `CUS-04` · CHK, SAF-1 | Tambahkan dua produk dengan stok cukup, coba kirim alamat kosong. Turunkan stok produk kedua dari Admin sebelum submit ulang dengan alamat valid. Pulihkan stok lalu checkout lagi. | Alamat kosong ditolak. Saat stok kurang, tidak ada pesanan baru, stok produk pertama tidak berubah, dan keranjang tetap utuh. Checkout sukses menghasilkan pesanan `PENDING`, mengurangi stok, mengosongkan keranjang, dan menampilkan konfirmasi. |
| `CUS-05` · ORD, BR-5, SEC-7 | Buka riwayat, pakai filter status dan lihat detail. Ubah harga produk dari Admin, lalu buka lagi pesanan lama. Buka URL detail itu dengan akun pelanggan lain. | Pesanan terbaru tampil lebih dulu; progres sesuai status; harga dan total pesanan lama tetap. Akun lain mendapat halaman `404`. |
| `ADM-01` · AUTH, SEC-5 | Buka `/admin` sebagai tamu, coba login Admin dengan akun pelanggan, lalu ulangi dengan akun Admin. Uji Logout. | Tamu dialihkan ke login, akun pelanggan ditolak, Admin masuk ke dashboard. Logout menghapus sesi Admin. |
| `ADM-02` · DSH, TRX | Buat pesanan dari storefront, periksa dashboard dan filter transaksi, buka detail, lalu majukan status satu tahap setiap kali sampai selesai. | Pesanan baru masuk daftar dan menambah hitungan `PENDING`. Status bergerak `PENDING → DIPROSES → DIKIRIM → SELESAI`; waktu pembaruan berubah. `totalPendapatan` baru bertambah ketika pesanan `SELESAI`. |
| `ADM-03` · PRD, SEC-6 | Buat produk dengan JPG/PNG/WebP ≤ 2 MiB. Coba harga atau stok negatif, file bukan gambar, dan gambar > 2 MiB. Edit harga tanpa memilih foto baru. | Pratinjau dan foto yang valid tampil; input yang tidak valid ditolak. Edit menyimpan harga tanpa mengganti gambar lama. Produk stok 0 tetap ada di daftar Admin. |
| `ADM-04` · PRD, SAF-2 | Buka dialog hapus dan batalkan. Ulangi lalu konfirmasi pada produk yang pernah dipesan. Bandingkan dengan produk yang belum pernah dipesan. | Batal tidak mengubah data. Produk yang pernah dipesan diarsipkan dan muncul saat filter produk terhapus diaktifkan; produk lain dihapus permanen. Item keranjang terkait ikut terhapus pada kedua kasus. |
| `ADM-05` · CUS-1…4 | Cari pelanggan berdasarkan nama atau email dan bandingkan `jumlahPesanan` dengan daftar transaksi. | Akun Admin tidak masuk daftar. Jumlah pesanan pelanggan benar dan respons tidak memuat `passwordHash`. |
| `UI-01` · UI-1, UI-7 | Bandingkan layar 01–12 dengan Figma di lebar 360 px dan desktop. Uji tombol, dialog, validasi inline, navigasi, dan keadaan kosong. | Tampilan tidak bergulir horizontal pada 360 px, konten terpusat dengan lebar maksimum 420 px di desktop, dan navigasi pelanggan terpisah dari navigasi Admin. |
| `PER-03` · PER-3 | Di DevTools → Network, nonaktifkan cache, pilih filter gambar, lalu muat ulang katalog pada viewport 360 px. Catat total transfer gambar yang dimuat pada layar awal. | Transfer gambar sekitar **1 MB atau kurang per layar**. Catat jika gambar dari unggahan Admin membuatnya melebihi target. |

## 3. Pengujian otomatis

Untuk angka performa yang dapat dibandingkan dengan CI, gunakan build produksi. Hentikan server development lebih dulu jika portnya sama. Jalankan dari `web/`:

```bash
npm run lint
npm run build -- --webpack
npm start -- --hostname localhost
```

Pada terminal lain di `web/`, dengan server dan database uji yang sama:

```bash
node --env-file=.env scripts/smoke-admin.mjs
node --env-file=.env scripts/load-catalog.mjs
```

`ADMIN_TEST_URL` dapat disetel jika server tidak memakai `http://localhost:3000`. Uji beban hanya menerima server lokal dan database lokal berakhiran `_test`.

| Pemeriksaan | Cakupan dan kriteria lulus |
|---|---|
| [Smoke test Admin](scripts/smoke-admin.mjs) | Login/logout, akses tanpa sesi `401`, penolakan `CUSTOMER` di endpoint Admin `403`, validasi upload `413`/`415`, CRUD produk, dashboard, pelanggan, dan transisi status ilegal `422`. Memeriksa snapshot harga dan checkout normal **< 3 detik**. Lima permintaan tambah keranjang serentak dengan stok 4 harus menghasilkan empat penambahan, satu `409`, dan satu baris dengan qty 4. Skrip meninggalkan data uji. |
| [Uji beban katalog](scripts/load-catalog.mjs) | Menyiapkan sedikitnya 500 produk aktif, lalu mengirim 50 permintaan serentak per rute untuk `/` dan `/api/products` setelah pemanasan. Semua respons harus `200` dan respons terlama **< 2 detik**. Produk tambahan milik skrip dibersihkan setelah tes. Skrip mengukur respons server, bukan total transfer gambar di browser. |
| [GitHub Actions UAT](../.github/workflows/uat.yml) | Menjalankan setup dan seed, lint, build dengan pemeriksaan TypeScript, kedua skrip, serta simulasi backup/pemulihan database dan gambar pada Node.js 20 dan MySQL 8.0. |

## 4. Peta file implementasi

Semua path di tabel relatif terhadap `web/`. File sumber tetap berada di direktori aslinya agar rujukan ini mengikuti implementasi di Git.

| Modul | UI | API / logika utama |
|---|---|---|
| Login dan registrasi pelanggan; login Admin | [Form pelanggan](src/components/customer/AuthFormClient.tsx), [form Admin](src/components/admin/AdminLoginForm.tsx) | [Endpoint auth](src/app/api/auth/), [cookie sesi dan pemeriksaan role](src/lib/auth.ts), [guard halaman Admin](src/lib/admin-session.ts) |
| Katalog dan detail produk | [Halaman katalog](src/app/%28customer%29/page.tsx), [filter dan daftar](src/components/customer/CatalogClient.tsx), [detail produk](src/components/customer/ProductDetailClient.tsx) | [Endpoint produk publik](src/app/api/products/), [foto produk demo](public/images/products/) |
| Keranjang | [Halaman keranjang](src/app/%28customer%29/keranjang/), [kontrol qty dan hapus](src/components/customer/CartClient.tsx) | [Endpoint keranjang](src/app/api/cart/), [ringkasan dan total](src/lib/cart.ts) |
| Checkout dan riwayat pelanggan | [Halaman checkout](src/app/%28customer%29/checkout/), [form alamat](src/components/customer/CheckoutClient.tsx), [halaman pesanan](src/app/%28customer%29/pesanan/) | [Transaksi checkout, daftar, dan detail](src/app/api/orders/), [pemetaan snapshot dan DTO](src/lib/mappers.ts) |
| Dashboard Admin | [Halaman dashboard](src/app/admin/%28protected%29/page.tsx) | [Endpoint dashboard](src/app/api/admin/dashboard/), [agregasi dan kueri Admin](src/lib/admin-data.ts) |
| Produk Admin | [Halaman produk](src/app/admin/%28protected%29/produk/), [form produk](src/components/admin/ProductForm.tsx), [dialog hapus](src/components/admin/DeleteProductDialog.tsx) | [Endpoint CRUD](src/app/api/admin/products/), [validasi produk](src/lib/admin-products.ts), [penyimpanan foto](src/lib/upload.ts) |
| Pesanan Admin | [Daftar dan detail pesanan](src/app/admin/%28protected%29/pesanan/), [kontrol status](src/components/admin/OrderStatusControl.tsx) | [Endpoint pesanan dan status](src/app/api/admin/orders/), [alur status dan tipe API](src/types/api.ts) |
| Pelanggan Admin | [Halaman pelanggan](src/app/admin/%28protected%29/pelanggan/) | [Endpoint pelanggan](src/app/api/admin/customers/), [kueri dengan pemilihan kolom eksplisit](src/lib/admin-data.ts) |
| Fondasi data dan deployment | — | [Skema](prisma/schema.prisma), [seed](prisma/seed.ts), [contoh konfigurasi lokal](.env.example), [contoh Nginx](deploy/nginx.conf.example) |

## 5. Bukti dan pencatatan hasil

| Verifikasi | Hasil tercatat |
|---|---|
| GitHub Actions — implementasi `448824d` | **Lulus** pada [run UAT #46125048151](https://github.com/BangKoy/Kelompok_3/actions/runs/46125048151): build, lint, uji API/performa, dan pemulihan backup di lingkungan CI. |
| Performa build lokal — 500 produk, 50 permintaan serentak | Maksimum **190 ms** untuk katalog HTML dan **114 ms** untuk API katalog. Satu checkout normal terukur **12 ms**. Ini angka dari lingkungan uji lokal, bukan jaminan produksi. |
| Pemeriksaan browser lokal | Alur pelanggan checkout → Admin memproses hingga `SELESAI` diuji di Chromium. Pemeriksaan 15 halaman tidak menemukan scroll horizontal pada 360 px; konten terpusat di desktop. |
| Validasi akhir | Persetujuan visual Figma, pengukuran transfer gambar per layar, serta uji HTTPS, penyimpanan upload, dan jadwal backup di server produksi perlu dicatat terpisah. |

Untuk setiap putaran UAT, catat **tanggal, commit, penguji, browser/viewport, dan lingkungan**. Gunakan format berikut untuk hasil aktual; simpan tautan screenshot atau log tanpa menyertakan kata sandi, cookie, atau isi `.env`.

| ID skenario | Hasil aktual | Status (Lulus/Gagal/Belum diuji) | Bukti atau nomor isu |
|---|---|---|---|
| `CUS-01` | — | Belum diuji pada putaran ini | — |
