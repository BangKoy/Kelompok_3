"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, Package, Users } from "lucide-react";
import { cn } from "@/lib/format";

const tabs = [
  { href: "/admin", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/admin/produk", label: "Produk", Icon: Package },
  { href: "/admin/pesanan", label: "Transaksi", Icon: ClipboardList },
  { href: "/admin/pelanggan", label: "Pelanggan", Icon: Users },
];

export function AdminBottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Navigasi Admin" className="sticky bottom-0 z-20 grid grid-cols-4 gap-1 border-t border-slate-700 bg-slate-dark px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-[11px] font-medium text-slate-300">
      {tabs.map(({ href, label, Icon }) => {
        const active = path === href || (href !== "/admin" && path.startsWith(`${href}/`));
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined} className={cn("flex min-h-11 flex-col items-center justify-center gap-1 rounded-lg hover:text-white", active && "bg-sky-950 text-white")}>
            <Icon className={cn("size-4", active && "text-sky-400")} aria-hidden="true" />{label}
          </Link>
        );
      })}
    </nav>
  );
}
