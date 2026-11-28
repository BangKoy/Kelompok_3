import { formatRupiah } from "@/lib/format";

export default function StorefrontHomePage() {
  return (
    <div className="space-y-4">
      <header className="bg-gradient-to-r from-[#EA580C] to-[#F97316] px-4 py-5 text-white">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-orange-100">
          FROZEN FOOD &amp; SNACK
        </p>
        <h1 className="font-heading mt-0.5 text-xl font-bold">
          FrostBite &amp; Snack
        </h1>
        <p className="mt-1 text-xs text-orange-50">
          Praktis, Beku Segar &amp; Camilan Renyah
        </p>
      </header>

      <section className="space-y-3 px-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
            Starter Project Siap Dikembangkan
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Fondasi Next.js App Router, Prisma ORM, tipe kontrak API, dan
            Design System Figma telah aktif. Tim Track 1 &amp; Track 2 dapat
            langsung membangun katalog, autentikasi, keranjang, checkout, dan
            riwayat pesanan.
          </p>
          <p className="font-price mt-3 text-sm font-bold text-[#EA580C]">
            Contoh format harga: {formatRupiah(42000)}
          </p>
        </div>

        <p className="text-center text-[11px] leading-relaxed text-slate-500">
          Gambar produk bersifat ilustratif. Data pelanggan hanya digunakan
          untuk pemrosesan pesanan.
        </p>
      </section>
    </div>
  );
}
