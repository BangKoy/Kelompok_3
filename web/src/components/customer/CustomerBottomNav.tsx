"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  LogOut,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/components/customer/CustomerContext";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/format";

export function shouldShowCustomerBottomNav(pathname: string): boolean {
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/checkout" ||
    pathname.startsWith("/produk/")
  ) {
    return false;
  }
  return true;
}

export function CustomerBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartQty, setUser, setCartQty, showToast } = useCustomer();
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  if (!shouldShowCustomerBottomNav(pathname)) {
    return null;
  }

  const isCatalogActive = pathname === "/";
  const isCartActive = pathname === "/keranjang";
  const isOrdersActive =
    pathname === "/pesanan" || pathname.startsWith("/pesanan/");

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await apiFetch<null>("/api/auth/logout", { method: "POST" });
      setUser(null);
      setCartQty(0);
      setAccountOpen(false);
      showToast({
        type: "info",
        message: "Anda telah keluar dari akun.",
      });
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      {accountOpen && user && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/45"
          role="dialog"
          aria-modal="true"
          aria-label="Informasi Akun"
          onClick={() => setAccountOpen(false)}
        >
          <div
            className="w-full max-w-[420px] rounded-t-2xl border-t border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100 font-heading text-base font-bold text-[#EA580C]">
                  {user.nama.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-heading truncate text-base font-bold text-[#0F172A]">
                    {user.nama}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup panel akun"
                onClick={() => setAccountOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/keranjang"
                onClick={() => setAccountOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100"
              >
                <ShoppingCart className="h-4 w-4 text-[#EA580C]" />
                <span>Keranjang{cartQty > 0 ? ` (${cartQty})` : ""}</span>
              </Link>
              <Link
                href="/pesanan"
                onClick={() => setAccountOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-medium text-[#0F172A] hover:bg-slate-100"
              >
                <ShoppingBag className="h-4 w-4 text-[#0284C7]" />
                <span>Pesanan Saya</span>
              </Link>
            </div>

            <div className="mt-4">
              <Button
                variant="destructive"
                className="w-full"
                isLoading={isLoggingOut}
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar dari Akun</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Navigasi Pelanggan"
        className="sticky bottom-0 z-30 grid grid-cols-4 border-t border-[#E2E8F0] bg-white px-1 py-1.5 text-[11px] font-medium text-[#64748B]"
      >
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center gap-1 rounded-lg py-1 transition-colors",
            isCatalogActive ? "text-[#EA580C]" : "hover:text-[#EA580C]"
          )}
        >
          <Home className="h-4 w-4" />
          <span>Katalog</span>
        </Link>

        <Link
          href="/keranjang"
          className={cn(
            "relative flex flex-col items-center gap-1 rounded-lg py-1 transition-colors",
            isCartActive ? "text-[#EA580C]" : "hover:text-[#EA580C]"
          )}
        >
          <div className="relative">
            <ShoppingCart className="h-4 w-4" />
            {user?.role === "CUSTOMER" && cartQty > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#EA580C] px-1 font-price text-[9px] font-bold text-white">
                {cartQty > 99 ? "99+" : cartQty}
              </span>
            )}
          </div>
          <span className="truncate">
            Keranjang{user?.role === "CUSTOMER" && cartQty > 0 ? ` (${cartQty})` : ""}
          </span>
        </Link>

        <Link
          href="/pesanan"
          className={cn(
            "flex flex-col items-center gap-1 rounded-lg py-1 transition-colors",
            isOrdersActive ? "text-[#EA580C]" : "hover:text-[#EA580C]"
          )}
        >
          <ShoppingBag className="h-4 w-4" />
          <span>Pesanan Saya</span>
        </Link>

        {user ? (
          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-lg py-1 transition-colors",
              accountOpen ? "text-[#EA580C]" : "hover:text-[#EA580C]"
            )}
          >
            <User className="h-4 w-4" />
            <span className="max-w-full truncate px-1">Akun</span>
          </button>
        ) : (
          <Link
            href="/login"
            className="flex flex-col items-center gap-1 rounded-lg py-1 transition-colors hover:text-[#EA580C]"
          >
            <User className="h-4 w-4" />
            <span>Akun</span>
          </Link>
        )}
      </nav>
    </>
  );
}
