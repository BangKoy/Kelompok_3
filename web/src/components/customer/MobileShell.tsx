"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import {
  CustomerBottomNav,
  shouldShowCustomerBottomNav,
} from "@/components/customer/CustomerBottomNav";
import { useCustomer } from "@/components/customer/CustomerContext";
import { cn } from "@/lib/format";

/**
 * Container mobile-first Storefront Customer sesuai AGENT.md & Figma (360px - 420px).
 */
export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toast, dismissToast } = useCustomer();
  const hasBottomNav = shouldShowCustomerBottomNav(pathname);

  return (
    <div className="min-h-dvh w-full bg-[#F1F5F9]">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[420px] flex-col overflow-x-clip border-x border-slate-200 bg-[#F8FAFC] shadow-sm">
        {toast && (
          <div className="pointer-events-none fixed inset-x-0 top-3 z-50 mx-auto flex w-full max-w-[420px] justify-center px-3">
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "pointer-events-auto flex w-full items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white shadow-lg",
                toast.type === "success" && "bg-[#16A34A]",
                toast.type === "error" && "bg-[#DC2626]",
                toast.type === "info" && "bg-[#0F172A]"
              )}
            >
              <div className="flex min-w-0 items-center gap-2">
                {toast.type === "success" && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                )}
                {toast.type === "error" && (
                  <AlertCircle className="h-4 w-4 shrink-0" />
                )}
                {toast.type === "info" && <Info className="h-4 w-4 shrink-0" />}
                <span className="truncate">{toast.message}</span>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {toast.actionLabel && toast.actionHref && (
                  <Link
                    href={toast.actionHref}
                    onClick={dismissToast}
                    className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/30"
                  >
                    {toast.actionLabel}
                  </Link>
                )}
                <button
                  type="button"
                  aria-label="Tutup notifikasi"
                  onClick={dismissToast}
                  className="rounded p-0.5 text-white/80 hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <main className={cn("flex-1", hasBottomNav ? "pb-4" : "pb-0")}>
          {children}
        </main>

        <CustomerBottomNav />
      </div>
    </div>
  );
}
