import { ShieldCheck } from "lucide-react";
import { AdminPagination, AdminSearch, EmptyAdminList, PageHeading, type AdminSearchParams } from "@/components/admin/AdminList";
import { adminCard } from "@/components/admin/styles";
import { listQuery } from "@/lib/admin-api";
import { listAdminCustomers } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-session";
import { cn, formatTanggalId } from "@/lib/format";

const path = "/admin/pelanggan";
const avatarColors = ["bg-amber-100 text-amber-800", "bg-sky-100 text-sky-800", "bg-violet-100 text-violet-800", "bg-emerald-100 text-emerald-800"];

export default async function AdminCustomersPage({ searchParams }: { searchParams: Promise<AdminSearchParams> }) {
  await requireAdminPage(path);
  const parsed = listQuery.safeParse(await searchParams);
  const query = parsed.success ? parsed.data : listQuery.parse({});
  const { q, page, limit } = query;
  const { data, total } = await listAdminCustomers(query);
  return <div className="space-y-3.5">
    <PageHeading title="Daftar Pelanggan" subtitle="Akun terdaftar dan jumlah pesanan." end={<span className="shrink-0 rounded-full bg-sky-800 px-2.5 py-1 text-[10px] font-semibold">{total} Akun</span>} />
    <AdminSearch path={path} q={q} placeholder="Cari nama atau email…" />
    <p className="flex gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900"><ShieldCheck className="mt-0.5 size-4 shrink-0" /><span><strong>Proteksi Privasi (CUS-3):</strong> Kata sandi atau hash bcrypt pelanggan tidak pernah disertakan pada query maupun tampilan Admin.</span></p>
    {!parsed.success && <p role="alert" className="text-xs text-amber-800">Filter tidak valid; menampilkan daftar awal.</p>}
    {data.length ? <ul className="space-y-2.5">{data.map((customer, index) => {
      const initials = customer.nama.trim().split(/\s+/).slice(0, 2).map((word) => [...word][0]?.toUpperCase()).join("") || "–";
      return <li key={customer.id} className={`${adminCard} flex items-center gap-2.5 p-3`}>
        <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold", avatarColors[index % avatarColors.length])}>{initials}</span>
        <div className="min-w-0 flex-1"><p className="font-heading text-sm font-semibold break-words">{customer.nama}</p><p className="text-xs break-all text-slate-600">{customer.email}</p><p className="mt-0.5 text-[10px] text-slate-600">Terdaftar: {formatTanggalId(customer.createdAt)}</p></div>
        <span className="shrink-0 rounded-full bg-sky-50 px-2 py-1 text-[10px] font-semibold text-sky-900">{customer.jumlahPesanan} Pesanan</span>
      </li>;
    })}</ul> : <EmptyAdminList>{q ? "Pelanggan tidak ditemukan." : "Belum ada pelanggan terdaftar."}</EmptyAdminList>}
    <AdminPagination path={path} page={page} limit={limit} total={total} filters={{ q }} />
  </div>;
}
