import Link from "next/link";
import { adminCard, adminLink } from "@/components/admin/styles";

export default function AdminNotFound() {
  return <section className={`${adminCard} space-y-3 p-5`}>
    <h1 className="font-heading text-lg font-bold">Data tidak ditemukan</h1>
    <p className="text-sm text-slate-600">Produk atau pesanan ini tidak tersedia.</p>
    <Link href="/admin" className={adminLink}>Kembali ke Dashboard</Link>
  </section>;
}
