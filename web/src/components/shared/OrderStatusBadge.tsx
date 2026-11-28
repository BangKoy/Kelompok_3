import { cn } from "@/lib/format";
import type { OrderStatus } from "@/types/api";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Pending",
    className: "bg-amber-50 text-amber-700 border-amber-200",
  },
  DIPROSES: {
    label: "Diproses",
    className: "bg-sky-50 text-[#0284C7] border-sky-200",
  },
  DIKIRIM: {
    label: "Dikirim",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  SELESAI: {
    label: "Selesai",
    className: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  },
};

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  );
}
