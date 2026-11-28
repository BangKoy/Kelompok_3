import type { ReactNode } from "react";
import { adminCard } from "./styles";

export function KpiCard({ label, value, children }: { label: string; value: number; children: ReactNode }) {
  return <section className={`${adminCard} p-3`}>
    <p className="text-[10px] font-semibold tracking-wider text-slate-600 uppercase">{label}</p>
    <p className="font-price my-1 break-all text-2xl font-bold">{value.toLocaleString("id-ID")}</p>
    {children}
  </section>;
}
