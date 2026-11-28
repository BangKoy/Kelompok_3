"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function notifyAdmin(message: string) {
  window.dispatchEvent(new CustomEvent("admin:notice", { detail: message }));
}

export function AdminToast() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function show(event: Event) {
      clearTimeout(timer);
      setMessage((event as CustomEvent<string>).detail);
      timer = setTimeout(() => setMessage(""), 4500);
    }
    window.addEventListener("admin:notice", show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("admin:notice", show);
    };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-18 z-30 mx-auto w-[calc(100%-2rem)] max-w-[388px]">
      {message && <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-800 shadow-md"><CheckCircle2 className="size-4 shrink-0" />{message}</div>}
    </div>
  );
}
