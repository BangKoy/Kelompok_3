import Link from "next/link";
import { ClipboardList, LayoutDashboard, Package, Users } from "lucide-react";

interface AdminMobileShellProps {
  children: React.ReactNode;
  adminName?: string;
}

/**
 * Container mobile-first CMS Back-Office Admin sesuai AGENT.md & Figma Layar 08-12.
 */
export function AdminMobileShell({
  children,
  adminName = "Pengelola Toko",
}: AdminMobileShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[#F1F5F9]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col border-x border-slate-200 bg-[#F8FAFC] shadow-sm">
        <header className="sticky top-0 z-20 flex items-center justify-between bg-[#0F172A] px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0284C7] text-xs font-bold tracking-tight text-white">
              ADM
            </span>
            <div>
              <p className="font-heading text-sm font-bold leading-tight">
                Back-Office Toko
              </p>
              <p className="text-[11px] text-slate-300">{adminName}</p>
            </div>
          </div>
          <Link
            href="/admin/login"
            className="rounded-md border border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800"
          >
            Logout
          </Link>
        </header>

        <main className="flex-1 p-4 pb-20">{children}</main>

        <nav
          aria-label="Navigasi Admin"
          className="sticky bottom-0 z-20 grid grid-cols-4 border-t border-slate-800 bg-[#0F172A] px-2 py-2 text-[11px] font-medium text-slate-300"
        >
          <Link
            href="/admin"
            className="flex flex-col items-center gap-1 py-1 text-white"
          >
            <LayoutDashboard className="h-4 w-4 text-[#0284C7]" />
            <span>Dashboard</span>
          </Link>
          <Link
            href="/admin/produk"
            className="flex flex-col items-center gap-1 py-1 hover:text-white"
          >
            <Package className="h-4 w-4" />
            <span>Produk</span>
          </Link>
          <Link
            href="/admin/pesanan"
            className="flex flex-col items-center gap-1 py-1 hover:text-white"
          >
            <ClipboardList className="h-4 w-4" />
            <span>Transaksi</span>
          </Link>
          <Link
            href="/admin/pelanggan"
            className="flex flex-col items-center gap-1 py-1 hover:text-white"
          >
            <Users className="h-4 w-4" />
            <span>Pelanggan</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
