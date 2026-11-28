import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminCard } from "./styles";

export type AdminSearchParams = Record<string, string | string[] | undefined>;

export function adminListHref(path: string, query: Record<string, string | number | undefined>) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params.size ? `${path}?${params}` : path;
}

export function PageHeading({ title, subtitle, end, back }: { title: string; subtitle?: string; end?: ReactNode; back?: string }) {
  return (
    <header className="flex items-center gap-2.5 rounded-2xl bg-slate-dark p-4 text-white">
      {back && <Link href={back} aria-label="Kembali" className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-800 hover:bg-slate-700"><ArrowLeft className="size-4" /></Link>}
      <div className="min-w-0 flex-1">
        <h1 className="font-heading text-lg font-bold leading-snug">{title}</h1>
        {subtitle && <p className="mt-1 text-xs leading-relaxed text-slate-300">{subtitle}</p>}
      </div>
      {end}
    </header>
  );
}

export function AdminSearch({ path, q, placeholder, children }: { path: string; q: string; placeholder: string; children?: ReactNode }) {
  return (
    <form action={path} method="get" className={`${adminCard} space-y-3 p-3`}>
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search aria-hidden="true" className="pointer-events-none absolute top-3 left-3 size-4 text-slate-500" />
          <Input key={q} type="search" name="q" defaultValue={q} aria-label={placeholder} placeholder={placeholder} className="pl-9 focus:border-sky-600 focus:ring-sky-500/20" />
        </div>
        <Button type="submit" variant="secondary">Cari</Button>
      </div>
      {children}
    </form>
  );
}

export function AdminPagination({ path, page, limit, total, filters }: { path: string; page: number; limit: number; total: number; filters: Record<string, string | undefined> }) {
  const last = Math.max(1, Math.ceil(total / limit));
  if (page === 1 && last === 1) return null;
  const href = (target: number) => adminListHref(path, { ...filters, page: target, limit });
  const className = "grid size-10 place-items-center rounded-xl border border-slate-200 bg-white hover:bg-sky-50";
  return (
    <nav aria-label="Paginasi" className="flex items-center justify-between gap-2 text-xs text-slate-600">
      {page > 1 ? <Link href={href(Math.min(page - 1, last))} aria-label="Halaman sebelumnya" className={className}><ChevronLeft className="size-4" /></Link> : <span className="size-10" />}
      <span>Halaman {page} / {last} · {total} hasil</span>
      {page < last ? <Link href={href(page + 1)} aria-label="Halaman berikutnya" className={className}><ChevronRight className="size-4" /></Link> : <span className="size-10" />}
    </nav>
  );
}

export function EmptyAdminList({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-600">{children}</p>;
}
