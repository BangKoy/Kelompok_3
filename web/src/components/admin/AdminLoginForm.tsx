"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import type { LoginResponseData } from "@/types/api";
import { adminPrimary, fieldIssue } from "./styles";

export function AdminLoginForm({ destination }: { destination: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [details, setDetails] = useState<Record<string, unknown>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setMessage("");
    setDetails({});
    setBusy(true);
    const result = await apiFetch<LoginResponseData>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: fields.get("email"), password: fields.get("password") }),
    });
    if (!result.success) {
      setMessage(result.error.message);
      setDetails(result.error.details ?? {});
    } else if (result.data.user.role === "ADMIN") {
      return window.location.replace(destination);
    } else {
      const logout = await apiFetch<null>("/api/auth/logout", { method: "POST" });
      setMessage(logout.success ? "Akun ini tidak memiliki hak akses Admin" : "Akun ini tidak memiliki hak akses Admin. Sesi pelanggan belum bisa diakhiri; silakan logout dari etalase.");
    }
    setBusy(false);
  }

  return (
    <form method="post" onSubmit={submit} className="space-y-4 p-5">
      <fieldset disabled={busy} className="space-y-4">
        {[["email", "Email", "email", "username"], ["password", "Kata sandi", "password", "current-password"]].map(([name, label, type, autoComplete]) => {
          const error = fieldIssue(details, name);
          return (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-semibold" htmlFor={name}>{label}</label>
              <Input required id={name} name={name} type={type} autoComplete={autoComplete} state={error ? "error" : "default"} aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined} />
              {error && <p id={`${name}-error`} className="text-xs text-red-700">{error}</p>}
            </div>
          );
        })}
        {message && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800">{message}</p>}
        <Button type="submit" size="lg" className={`w-full ${adminPrimary}`} isLoading={busy}>Masuk ke Back-Office Admin {!busy && <ArrowRight className="size-4" />}</Button>
      </fieldset>
    </form>
  );
}
