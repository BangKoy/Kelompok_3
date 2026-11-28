import { cn } from "@/lib/format";
import type { OrderStatus } from "@/types/api";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "PENDING", label: "1. Pending" },
  { key: "DIPROSES", label: "2. Diproses" },
  { key: "DIKIRIM", label: "3. Dikirim" },
  { key: "SELESAI", label: "4. Selesai" },
];

export function OrderProgressStepper({ status }: { status: OrderStatus }) {
  const currentIndex = STEPS.findIndex((step) => step.key === status);

  return (
    <div
      aria-label="Progres status pesanan"
      className="grid grid-cols-4 gap-1.5"
    >
      {STEPS.map((step, index) => {
        const isDone = index < currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <div key={step.key} className="flex flex-col gap-1">
            <div
              className={cn(
                "h-1.5 w-full rounded-full transition-colors",
                isDone && "bg-[#16A34A]",
                isCurrent && step.key === "PENDING" && "bg-[#F97316]",
                isCurrent && step.key === "DIPROSES" && "bg-[#0284C7]",
                isCurrent && step.key === "DIKIRIM" && "bg-indigo-600",
                isCurrent && step.key === "SELESAI" && "bg-[#16A34A]",
                !isDone && !isCurrent && "bg-slate-200"
              )}
            />
            <span
              className={cn(
                "truncate text-[10px] leading-tight",
                isCurrent && "font-semibold text-[#0F172A]",
                isDone && "font-medium text-[#16A34A]",
                !isDone && !isCurrent && "text-slate-400"
              )}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
