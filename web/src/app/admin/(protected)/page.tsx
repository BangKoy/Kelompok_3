import Link from "next/link";
import { ArrowRight, CircleDot, Wallet } from "lucide-react";
import { EmptyAdminList } from "@/components/admin/AdminList";
import { KpiCard } from "@/components/admin/KpiCard";
import { adminStatusLabel, OrderCard } from "@/components/admin/OrderCard";
import { adminCard } from "@/components/admin/styles";
import { getAdminDashboard } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-session";
import { formatRupiah } from "@/lib/format";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const stats = await getAdminDashboard();
  return (
    <div className="space-y-3.5">
      <section className="rounded-2xl bg-slate-dark p-4 text-white shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-sm font-medium text-slate-200"><Wallet className="size-4 shrink-0 text-sky-300" /> Total Pendapatan Toko</h1>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-950 px-2 py-1 text-[10px] font-semibold text-emerald-300"><CircleDot className="size-3" /> Real-Time</span>
        </div>
        <p className="font-price mt-3 text-[clamp(1.25rem,6vw,1.875rem)] font-bold break-words">{formatRupiah(stats.totalPendapatan)}</p>
        <p className="mt-1.5 text-xs text-slate-300">Total seluruh pesanan: <span className="font-price break-words">{formatRupiah(stats.totalNilaiSemuaPesanan)}</span></p>
      </section>
      <div className="grid grid-cols-2 gap-3">
        <KpiCard label="Total Pesanan" value={stats.totalPesanan}>
          <p className="text-[11px] font-semibold text-amber-800">• {stats.pesananPerStatus.PENDING} Menunggu Diproses</p>
          <div className="mt-2 grid gap-0.5 text-[10px] text-slate-600">
            {(["DIPROSES", "DIKIRIM", "SELESAI"] as const).map((status) => <span key={status}>{adminStatusLabel[status]}: <span className="font-price">{stats.pesananPerStatus[status]}</span></span>)}
          </div>
        </KpiCard>
        <KpiCard label="Pelanggan" value={stats.totalPelanggan}><p className="text-[11px] font-semibold text-sky-800">Akun Terdaftar</p></KpiCard>
      </div>
      <section className={`${adminCard} p-3`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 className="font-heading text-sm font-bold">Pesanan Terbaru Masuk</h2>
          <Link href="/admin/pesanan" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-sky-800 hover:underline">Semua <ArrowRight className="size-3.5" /></Link>
        </div>
        {stats.pesananTerbaru.length ? <div>{stats.pesananTerbaru.map((order) => <OrderCard key={order.id} order={order} compact />)}</div> : <EmptyAdminList>Belum ada pesanan masuk.</EmptyAdminList>}
      </section>
    </div>
  );
}
