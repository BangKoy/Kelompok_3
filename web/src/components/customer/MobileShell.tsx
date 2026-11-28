import Link from "next/link";
import { Home, ShoppingBag, ShoppingCart, User } from "lucide-react";

interface MobileShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  cartQty?: number;
}

/**
 * Container mobile-first Storefront Customer sesuai AGENT.md & Figma (360px - 420px).
 */
export function MobileShell({
  children,
  showBottomNav = true,
  cartQty = 0,
}: MobileShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#F1F5F9]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col border-x border-slate-200 bg-[#F8FAFC] shadow-sm">
        <main className="flex-1 pb-20">{children}</main>

        {showBottomNav && (
          <nav
            aria-label="Navigasi Pelanggan"
            className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-slate-200 bg-white px-2 py-2 text-[11px] font-medium text-slate-500"
          >
            <Link
              href="/"
              className="flex flex-col items-center gap-1 py-1 text-[#EA580C]"
            >
              <Home className="h-4 w-4" />
              <span>Katalog</span>
            </Link>
            <Link
              href="/keranjang"
              className="relative flex flex-col items-center gap-1 py-1 hover:text-[#EA580C]"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>
                Keranjang{cartQty > 0 ? ` (${cartQty})` : ""}
              </span>
            </Link>
            <Link
              href="/pesanan"
              className="flex flex-col items-center gap-1 py-1 hover:text-[#EA580C]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Pesanan</span>
            </Link>
            <Link
              href="/login"
              className="flex flex-col items-center gap-1 py-1 hover:text-[#EA580C]"
            >
              <User className="h-4 w-4" />
              <span>Akun</span>
            </Link>
          </nav>
        )}
      </div>
    </div>
  );
}
