import * as React from "react";
import { cn } from "@/lib/format";

type BadgeVariant = "orange" | "amber" | "cyan" | "emerald" | "red" | "slate";

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  orange: "bg-orange-50 text-[#EA580C] border-orange-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  cyan: "bg-sky-50 text-[#0284C7] border-sky-200",
  emerald: "bg-emerald-50 text-[#16A34A] border-emerald-200",
  red: "bg-red-50 text-[#DC2626] border-red-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "slate",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        BADGE_VARIANTS[variant],
        className
      )}
      {...props}
    />
  );
}
