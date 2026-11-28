"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCustomer } from "@/components/customer/CustomerContext";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/format";
import { isSafeCustomerNextPath } from "@/lib/request";
import type { LoginResponseData, RegisterResponseData } from "@/types/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  nama?: string;
  email?: string;
  password?: string;
}

export function AuthFormClient({
  mode,
  nextPath,
  infoCode,
}: {
  mode: "login" | "register";
  nextPath?: string;
  infoCode?: string;
}) {
  const router = useRouter();
  const { setUser, refreshCart, showToast } = useCustomer();

  const [nama, setNama] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);

  const [touched, setTouched] = React.useState<{
    nama?: boolean;
    email?: boolean;
    password?: boolean;
  }>({});
  const [serverErrors, setServerErrors] = React.useState<FieldErrors>({});
  const [bannerError, setBannerError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const isRegister = mode === "register";

  function validateClient(): FieldErrors {
    const errors: FieldErrors = {};
    if (isRegister && nama.trim().length === 0) {
      errors.nama = "Nama lengkap wajib diisi";
    }
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      errors.email = "Alamat email wajib diisi";
    } else if (!EMAIL_REGEX.test(cleanEmail)) {
      errors.email = "Format email tidak valid";
    }

    if (!password) {
      errors.password = "Kata sandi wajib diisi";
    } else if (isRegister && password.length < 8) {
      errors.password = `Kata sandi wajib diisi minimal 8 karakter (Saat ini: ${password.length} karakter)`;
    }
    return errors;
  }

  const clientErrors = validateClient();

  function getFieldError(field: keyof FieldErrors): string | undefined {
    if (serverErrors[field]) return serverErrors[field];
    if (touched[field]) return clientErrors[field];
    return undefined;
  }

  function getFieldState(
    field: keyof FieldErrors,
    value: string
  ): "default" | "valid" | "error" {
    const err = getFieldError(field);
    if (err) return "error";
    if (touched[field] && value.trim().length > 0 && !clientErrors[field]) {
      return "valid";
    }
    return "default";
  }

  const querySuffix = isSafeCustomerNextPath(nextPath)
    ? `?next=${encodeURIComponent(nextPath)}${infoCode ? `&info=${encodeURIComponent(infoCode)}` : ""}`
    : infoCode
      ? `?info=${encodeURIComponent(infoCode)}`
      : "";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ nama: true, email: true, password: true });
    setServerErrors({});
    setBannerError(null);

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setBannerError("Periksa kembali data yang Anda masukkan.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegister) {
        const res = await apiFetch<RegisterResponseData>("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            nama: nama.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        });

        if (!res.success) {
          setBannerError(res.error.message);
          const nextFieldErrors: FieldErrors = {};
          const details = res.error.details;
          if (details) {
            if (Array.isArray(details.nama) && details.nama[0]) {
              nextFieldErrors.nama = String(details.nama[0]);
            }
            if (Array.isArray(details.email) && details.email[0]) {
              nextFieldErrors.email = String(details.email[0]);
            }
            if (Array.isArray(details.password) && details.password[0]) {
              nextFieldErrors.password = String(details.password[0]);
            }
          }
          if (res.error.code === "CONFLICT" && !nextFieldErrors.email) {
            nextFieldErrors.email = "Email sudah terdaftar";
          }
          setServerErrors(nextFieldErrors);
          return;
        }

        setUser(res.data.user);
        await refreshCart();
        showToast({
          type: "success",
          message: `Selamat datang, ${res.data.user.nama}!`,
        });

        const destination = isSafeCustomerNextPath(nextPath) ? nextPath : "/";
        router.push(destination);
        router.refresh();
        return;
      }

      const res = await apiFetch<LoginResponseData>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      if (!res.success) {
        setBannerError(res.error.message);
        const details = res.error.details;
        if (details) {
          const nextFieldErrors: FieldErrors = {};
          if (Array.isArray(details.email) && details.email[0]) {
            nextFieldErrors.email = String(details.email[0]);
          }
          if (Array.isArray(details.password) && details.password[0]) {
            nextFieldErrors.password = String(details.password[0]);
          }
          setServerErrors(nextFieldErrors);
        }
        return;
      }

      setUser(res.data.user);
      if (res.data.user.role === "CUSTOMER") {
        await refreshCart();
      }
      showToast({
        type: "success",
        message: `Halo, ${res.data.user.nama}!`,
      });

      const destination =
        res.data.user.role === "CUSTOMER" && isSafeCustomerNextPath(nextPath)
          ? nextPath
          : res.data.redirectTo;
      router.push(destination);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F8FAFC]">
      <header className="bg-gradient-to-r from-[#EA580C] to-[#F97316] px-5 pt-7 pb-6 text-white">
        <span className="inline-flex rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase">
          FROZEN FOOD &amp; SNACK
        </span>
        <h1 className="font-heading mt-2 text-2xl font-bold tracking-tight">
          FrostBite &amp; Snack
        </h1>
        <p className="mt-1 text-xs text-orange-50">
          Praktis, Beku Segar &amp; Camilan Renyah
        </p>
      </header>

      <div className="px-4 pt-4 pb-8">
        <div
          role="tablist"
          aria-label="Pilih mode autentikasi"
          className="grid grid-cols-2 rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
        >
          <Link
            href={`/register${querySuffix}`}
            role="tab"
            aria-selected={isRegister}
            className={cn(
              "rounded-lg py-2 text-center text-xs font-semibold transition-colors",
              isRegister
                ? "bg-[#EA580C] text-white shadow-xs"
                : "text-slate-600 hover:text-[#0F172A]"
            )}
          >
            Daftar Pelanggan Baru
          </Link>
          <Link
            href={`/login${querySuffix}`}
            role="tab"
            aria-selected={!isRegister}
            className={cn(
              "rounded-lg py-2 text-center text-xs font-semibold transition-colors",
              !isRegister
                ? "bg-[#EA580C] text-white shadow-xs"
                : "text-slate-600 hover:text-[#0F172A]"
            )}
          >
            Masuk (Login)
          </Link>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          {infoCode === "cart" && !bannerError && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-[#0284C7]">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Silakan login untuk menambahkan produk ke keranjang belanja.
              </span>
            </div>
          )}

          {bannerError && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-[#DC2626]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">
                  {isRegister ? "Registrasi Gagal" : "Login Gagal"}
                </p>
                <p className="mt-0.5">{bannerError}</p>
              </div>
            </div>
          )}

          <form method="post" onSubmit={handleSubmit} noValidate className="space-y-3.5">
            {isRegister && (
              <div>
                <label
                  htmlFor="auth-nama"
                  className="mb-1 block text-xs font-semibold text-[#0F172A]"
                >
                  Nama Lengkap <span className="text-[#DC2626]">*</span>
                </label>
                <Input
                  id="auth-nama"
                  name="nama"
                  type="text"
                  autoComplete="name"
                  placeholder="Contoh: Rani Wijaya"
                  value={nama}
                  state={getFieldState("nama", nama)}
                  onChange={(e) => {
                    setNama(e.target.value);
                    setServerErrors((prev) => ({ ...prev, nama: undefined }));
                  }}
                  onBlur={() => setTouched((prev) => ({ ...prev, nama: true }))}
                />
                {getFieldError("nama") ? (
                  <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                    {getFieldError("nama")}
                  </p>
                ) : (
                  getFieldState("nama", nama) === "valid" && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#16A34A]">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>Nama valid</span>
                    </p>
                  )
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-semibold text-[#0F172A]"
              >
                Alamat Email <span className="text-[#DC2626]">*</span>
              </label>
              <Input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                state={getFieldState("email", email)}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setServerErrors((prev) => ({ ...prev, email: undefined }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
              />
              {getFieldError("email") ? (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {getFieldError("email")}
                </p>
              ) : (
                getFieldState("email", email) === "valid" && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#16A34A]">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Format email valid</span>
                  </p>
                )
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="text-xs font-semibold text-[#0F172A]"
                >
                  Kata Sandi <span className="text-[#DC2626]">*</span>
                </label>
                {isRegister && (
                  <span className="text-[11px] text-slate-500">
                    Min. 8 karakter
                  </span>
                )}
              </div>
              <div className="relative">
                <Input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  placeholder={
                    isRegister
                      ? "Minimal 8 karakter"
                      : "Masukkan kata sandi Anda"
                  }
                  value={password}
                  state={getFieldState("password", password)}
                  className="pr-10"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setServerErrors((prev) => ({
                      ...prev,
                      password: undefined,
                    }));
                  }}
                  onBlur={() =>
                    setTouched((prev) => ({ ...prev, password: true }))
                  }
                />
                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Lihat kata sandi"
                  }
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {getFieldError("password") ? (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {getFieldError("password")}
                </p>
              ) : (
                isRegister &&
                getFieldState("password", password) === "valid" && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#16A34A]">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>Kata sandi memenuhi syarat minimal</span>
                  </p>
                )
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isSubmitting}
              className="mt-2 w-full"
            >
              <span>
                {isRegister
                  ? "Daftar & Masuk ke Katalog"
                  : "Masuk ke Katalog"}
              </span>
              {!isSubmitting && <ArrowRight className="h-4 w-4" />}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs text-slate-500">
            {isRegister ? "Sudah punya akun? " : "Belum punya akun? "}
            <Link
              href={
                isRegister ? `/login${querySuffix}` : `/register${querySuffix}`
              }
              className="font-semibold text-[#EA580C] hover:underline"
            >
              {isRegister ? "Masuk di sini" : "Daftar sekarang"}
            </Link>
          </p>
        </div>

        <div className="mt-4 space-y-3">
          <Link
            href="/"
            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-xs transition-colors hover:border-[#EA580C] hover:text-[#EA580C]"
          >
            <span>Tanpa Login: Lihat Katalog Produk</span>
            <ArrowRight className="h-4 w-4 text-[#EA580C]" />
          </Link>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-[11px] leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
            <p>
              <strong className="text-[#0F172A]">Keamanan Akun:</strong> Kata
              sandi di-hash menggunakan <code className="font-mono">bcrypt</code>{" "}
              dan sesi disimpan dalam cookie HTTP-only terenkripsi. Akun
              pelanggan baru otomatis terdaftar sebagai{" "}
              <code className="font-mono">CUSTOMER</code>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
