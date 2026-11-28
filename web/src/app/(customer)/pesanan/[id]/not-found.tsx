import Link from "next/link";
import { FileSearch } from "lucide-react";

export default function OrderNotFoundPage() {
  return (
    <div className="flex min-h-[75dvh] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626]">
        <FileSearch className="h-7 w-7" />
      </div>
      <h1 className="font-heading mt-4 text-lg font-bold text-[#0F172A]">
        Pesanan tidak ditemukan
      </h1>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
        Pesanan tidak tersedia atau tidak terdaftar pada akun Anda.
      </p>
      <Link
        href="/pesanan"
        className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-xs font-semibold text-white hover:bg-[#C2410C]"
      >
        Kembali ke Pesanan Saya
      </Link>
    </div>
  );
}
