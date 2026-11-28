"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/format";
import { adminPrimary } from "./styles";

export function AdminConfirm({ title, children, trigger, confirm, run, destructive }: {
  title: string; children: ReactNode; trigger: string; confirm: string;
  run: () => Promise<string | undefined>; destructive?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const failure = await run();
      if (failure) setError(failure);
      else dialog.current?.close();
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Button size={destructive ? "sm" : "lg"} variant={destructive ? "ghost" : "primary"} className={destructive ? "bg-red-50 text-red-700 hover:bg-red-100 hover:text-red-800" : `h-auto min-h-11 w-full whitespace-normal py-2 ${adminPrimary}`} onClick={() => { setError(""); dialog.current?.showModal(); }}>{trigger}</Button>
    <dialog ref={dialog} aria-labelledby={id} onCancel={(event) => { if (busy) event.preventDefault(); }} className={cn("m-auto w-[calc(100%-2rem)] max-w-[380px] rounded-2xl border bg-white p-4 text-slate-900 shadow-xl backdrop:bg-slate-950/55", destructive ? "border-chili-red" : "border-sky-300")}>
      <h2 id={id} className="font-heading flex items-center gap-2 text-sm font-bold"><AlertCircle className={cn("size-4 shrink-0", destructive ? "text-chili-red" : "text-frost-cyan")} />{title}</h2>
      <div className="mt-2 text-sm leading-relaxed break-words text-slate-600">{children}</div>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-red-700">{error}</p>}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => dialog.current?.close()}>Batal</Button>
        <Button variant={destructive ? "destructive" : "primary"} className={destructive ? undefined : adminPrimary} isLoading={busy} onClick={submit}>{confirm}</Button>
      </div>
    </dialog>
  </>;
}
