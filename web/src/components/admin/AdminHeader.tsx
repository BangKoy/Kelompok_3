"use client";

import { useState } from "react";
import { LogOut, Snowflake } from "lucide-react";
import { apiFetch } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export function AdminHeader({ adminName }: { adminName: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setBusy(true);
    setError("");
    const response = await apiFetch<null>("/api/auth/logout", { method: "POST" });
    if (response.success) return window.location.replace("/admin/login");
    setError(response.error.message);
    setBusy(false);
  }

  return (
    <header className="sticky top-0 z-20 bg-slate-dark px-4 py-3 text-white">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-content-center rounded-xl bg-frost-cyan text-center text-[9px] font-bold leading-3"><Snowflake className="mx-auto size-3.5" />ADM</span>
          <div className="min-w-0">
            <p className="font-heading text-sm font-bold">Back-Office Toko</p>
            <p className="truncate text-[11px] text-slate-300">{adminName}</p>
          </div>
        </div>
        <Button size="sm" variant="ghost" className="shrink-0 border border-slate-700 text-white hover:bg-slate-800 hover:text-white" onClick={logout} isLoading={busy}>
          {!busy && <LogOut className="size-3.5" />} Logout
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-200">{error}</p>}
    </header>
  );
}
