"use client";

import { useRouter } from "next/navigation";
import { CircleCheck, Info } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { ORDER_STATUS_FLOW, type AdminOrderDetailDTO, type OrderStatus } from "@/types/api";
import { AdminConfirm } from "./AdminConfirm";
import { adminStatusLabel } from "./OrderCard";
import { notifyAdmin } from "./AdminToast";

export function OrderStatusControl({ id, status, nextAllowedStatus }: { id: string; status: OrderStatus; nextAllowedStatus: OrderStatus | null }) {
  const router = useRouter();
  const next = ORDER_STATUS_FLOW[status] === nextAllowedStatus ? nextAllowedStatus : null;
  const nextLabel = next ? adminStatusLabel[next] : "";
  return <div className="space-y-3">
    <div>
      <p className="text-xs font-semibold">Alur status pesanan</p>
      <p className="mt-1 text-xs font-medium text-sky-900">Pending → Diproses → Dikirim → Selesai</p>
    </div>
    {next ? <AdminConfirm title="Konfirmasi Perubahan Status" trigger={`Majukan Status ke: '${nextLabel}' →`} confirm="Majukan Status" run={async () => {
      const result = await apiFetch<AdminOrderDetailDTO>(`/api/admin/orders/${encodeURIComponent(id)}/status`, {
        method: "PATCH", body: JSON.stringify({ status: next }),
      });
      if (!result.success) {
        if (result.error.code === "INVALID_STATUS_TRANSITION") router.refresh();
        return result.error.message;
      }
      notifyAdmin(`Status pesanan diperbarui ke ${nextLabel}`);
      router.refresh();
    }}>Ubah status pesanan ini dari <strong>{adminStatusLabel[status]}</strong> ke <strong>{nextLabel}</strong>?</AdminConfirm>
      : status === "SELESAI" && <p className="flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"><CircleCheck className="size-4" /> Pesanan Selesai</p>}
    <p className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] leading-relaxed text-amber-900"><Info className="mt-0.5 size-3.5 shrink-0" /><span><strong>Aturan TRX-4:</strong> Transisi melompat atau mundur ditolak otomatis oleh server.</span></p>
  </div>;
}
