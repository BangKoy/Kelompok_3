import Link from "next/link";
import { OrderStatusBadge } from "@/components/shared/OrderStatusBadge";
import { formatRupiah, formatTanggalId } from "@/lib/format";
import type { AdminOrderSummaryDTO, OrderStatus } from "@/types/api";
import { adminCard } from "./styles";

export const adminStatusLabel: Record<OrderStatus, string> = {
  PENDING: "Pending", DIPROSES: "Diproses", DIKIRIM: "Dikirim", SELESAI: "Selesai",
};

export function OrderCard({ order, compact = false }: { order: AdminOrderSummaryDTO; compact?: boolean }) {
  return (
    <article className={compact ? "border-t border-slate-100 py-3 first:border-t-0" : `${adminCard} overflow-hidden`}>
      <div className={compact ? "mb-1 flex items-start justify-between gap-3" : "flex items-start justify-between gap-3 bg-slate-dark px-3 py-3 text-white"}>
        <div className="min-w-0">
          <p className="font-price text-xs font-bold break-all">#{order.id}</p>
          <p className={compact ? "mt-0.5 text-xs break-words text-slate-600" : "mt-0.5 text-xs break-words text-slate-300"}>{order.customer.nama}</p>
        </div>
        <OrderStatusBadge status={order.status} className="shrink-0" />
      </div>
      <div className={compact ? "flex flex-wrap items-center justify-between gap-2" : "flex flex-wrap items-center justify-between gap-2 p-3"}>
        <div className="min-w-0">
          <p className="text-[11px] text-slate-600">{formatTanggalId(order.createdAt)}{!compact && ` · ${order.itemCount} item`}</p>
          <p className="font-price mt-0.5 text-xs font-bold">{formatRupiah(order.total)}</p>
        </div>
        <Link href={`/admin/pesanan/${encodeURIComponent(order.id)}`} aria-label={`${order.status === "PENDING" ? "Proses" : "Detail"} pesanan ${order.id}`} className={`rounded-lg px-3 py-2 text-xs font-semibold ${order.status === "PENDING" ? "bg-frost-cyan text-white hover:bg-sky-800" : "bg-slate-100 text-slate-800 hover:bg-slate-200"}`}>
          {order.status === "PENDING" ? "Proses" : "Detail"}
        </Link>
      </div>
    </article>
  );
}
