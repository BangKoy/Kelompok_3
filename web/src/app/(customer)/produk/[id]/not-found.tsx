import Link from "next/link";
import { PackageX } from "lucide-react";

export default function ProductNotFoundPage() {
  return (
    <div className="flex min-h-[75dvh] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626]">
        <PackageX className="h-7 w-7" />
      </div>
      <h1 className="font-heading mt-4 text-lg font-bold text-[#0F172A]">
        Produk tidak tersedia
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        Produk yang Anda cari tidak ditemukan atau sudah tidak dijual di toko.
      </p>
      <Link
        href="/"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-xs font-semibold text-white hover:bg-[#C2410C]"
      >
        Kembali ke Katalog
      </Link>
    </div>
  );
}
