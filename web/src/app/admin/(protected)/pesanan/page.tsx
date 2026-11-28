import Link from "next/link";
import { AdminPagination, AdminSearch, EmptyAdminList, PageHeading, adminListHref, type AdminSearchParams } from "@/components/admin/AdminList";
import { adminStatusLabel, OrderCard } from "@/components/admin/OrderCard";
import { orderQuery } from "@/lib/admin-api";
import { listAdminOrders } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-session";
import { cn } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/types/api";

const path = "/admin/pesanan";
const filters = ["", ...Object.keys(ORDER_STATUS_FLOW) as OrderStatus[]] as const;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<AdminSearchParams> }) {
  await requireAdminPage(path);
  const parsed = orderQuery.safeParse(await searchParams);
  const query = parsed.success ? parsed.data : orderQuery.parse({});
  const { q, status, page, limit } = query;
  const [{ data, total }, pending] = await Promise.all([listAdminOrders(query), prisma.order.count({ where: { status: "PENDING" } })]);
  return <div className="space-y-3.5">
    <PageHeading title="Manajemen Transaksi" subtitle="Pantau pesanan dan proses pengiriman." end={<span className="shrink-0 rounded-full bg-amber-950 px-2 py-1 text-[10px] font-semibold text-amber-200">{pending} Pending</span>} />
    <AdminSearch path={path} q={q} placeholder="Cari ID, nama atau email…">
      {status && <input type="hidden" name="status" value={status} />}
      <nav aria-label="Filter status" className="flex flex-wrap gap-1.5">
        {filters.map((value) => {
          const active = value === (status ?? "");
          return <Link key={value} href={adminListHref(path, { q, status: value, limit: limit === 20 ? undefined : limit })} aria-current={active ? "page" : undefined} className={cn("rounded-full border px-2.5 py-1.5 text-[11px] font-semibold", active ? "border-sky-200 bg-sky-100 text-sky-900" : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100")}>
            {value ? adminStatusLabel[value] : "Semua"}
          </Link>;
        })}
      </nav>
    </AdminSearch>
    {!parsed.success && <p role="alert" className="text-xs text-amber-800">Filter tidak valid; menampilkan daftar awal.</p>}
    {data.length ? <div className="space-y-3">{data.map((order) => <OrderCard key={order.id} order={order} />)}</div> : <EmptyAdminList>{q || status ? "Pesanan tidak ditemukan." : "Belum ada pesanan masuk."}</EmptyAdminList>}
    <AdminPagination path={path} page={page} limit={limit} total={total} filters={{ q, status }} />
  </div>;
}
