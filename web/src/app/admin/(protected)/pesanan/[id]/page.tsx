import { notFound } from "next/navigation";
import { Clock3, MapPin, Package } from "lucide-react";
import { PageHeading } from "@/components/admin/AdminList";
import { OrderStatusControl } from "@/components/admin/OrderStatusControl";
import { adminCard } from "@/components/admin/styles";
import { OrderStatusBadge } from "@/components/shared/OrderStatusBadge";
import { getAdminOrder } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-session";
import { formatRupiah, formatTanggalId } from "@/lib/format";

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage(`/admin/pesanan/${encodeURIComponent(id)}`);
  const order = await getAdminOrder(id);
  if (!order) notFound();
  return <div className="space-y-3.5">
    <PageHeading title="Detail Pesanan" back="/admin/pesanan" />
    <article className={`${adminCard} overflow-hidden`}>
      <header className="flex items-start justify-between gap-3 bg-slate-dark px-4 py-3 text-white">
        <div className="min-w-0 space-y-1">
          <h2 className="font-price text-sm font-bold break-all">#{order.id}</h2>
          <p className="text-xs break-words text-slate-200">{order.customer.nama}</p>
          <p className="text-[11px] break-all text-slate-300">{order.customer.email}</p>
        </div>
        <OrderStatusBadge status={order.status} className="shrink-0" />
      </header>
      <div className="space-y-4 p-4">
        <p className="flex items-center gap-2 rounded-lg bg-slate-100 p-2.5 text-xs text-slate-700"><Clock3 className="size-4 shrink-0" /> Status diperbarui: {formatTanggalId(order.updatedAt)}</p>
        <section>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-frost-cyan" /> Alamat Pengiriman</h3>
          <div className="mt-2 space-y-1 rounded-xl border border-slate-200 p-3 text-xs leading-relaxed break-words text-slate-700">
            <p className="font-semibold text-slate-900">{order.alamat.namaPenerima}</p><p>{order.alamat.telepon}</p><p className="whitespace-pre-line">{order.alamat.alamatLengkap}</p>
          </div>
        </section>
        <section>
          <h3 className="flex items-center gap-2 text-sm font-semibold"><Package className="size-4 text-frost-cyan" /> Item Pesanan</h3>
          <ul className="mt-1 divide-y divide-slate-100">
            {order.items.map((item) => <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 py-2 text-xs">
              <div className="min-w-0"><p className="font-medium break-words">{item.namaProduk}</p><p className="font-price mt-1 break-words text-[11px] text-slate-600">{item.qty} × {formatRupiah(item.hargaSatuan)}</p></div>
              <p className="font-price text-right font-semibold text-orange-700">{formatRupiah(item.subtotal)}</p>
            </li>)}
          </ul>
          <div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-2 text-sm font-bold"><span>Total Pesanan</span><span className="font-price break-words text-orange-700">{formatRupiah(order.total)}</span></div>
        </section>
        <div className="border-t border-slate-200 pt-4"><OrderStatusControl id={id} status={order.status} nextAllowedStatus={order.nextAllowedStatus} /></div>
      </div>
    </article>
  </div>;
}
