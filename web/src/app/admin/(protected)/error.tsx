"use client";

import { Button } from "@/components/ui/button";
import { adminCard, adminPrimary } from "@/components/admin/styles";

export default function AdminError({ reset }: { reset: () => void }) {
  return <section className={`${adminCard} space-y-3 p-5`}>
    <h1 className="font-heading text-lg font-bold">Data belum bisa dimuat</h1>
    <p role="alert" className="text-sm text-slate-600">Terjadi kesalahan saat memuat halaman Admin.</p>
    <Button onClick={reset} className={adminPrimary}>Coba lagi</Button>
  </section>;
}
