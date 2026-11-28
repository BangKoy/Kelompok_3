"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Info,
  MapPin,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { useCustomer } from "@/components/customer/CustomerContext";
import { apiFetch } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import type { CartSummaryDTO, CheckoutResponseData } from "@/types/api";

interface AddressErrors {
  namaPenerima?: string;
  telepon?: string;
  alamatLengkap?: string;
}

const PHONE_REGEX = /^[0-9+\-\s()]+$/;

export function CheckoutClient({
  initialCart,
  defaultRecipientName,
}: {
  initialCart: CartSummaryDTO;
  defaultRecipientName: string;
}) {
  const router = useRouter();
  const { setCartQty, showToast } = useCustomer();

  const [namaPenerima, setNamaPenerima] = React.useState(defaultRecipientName);
  const [telepon, setTelepon] = React.useState("");
  const [alamatLengkap, setAlamatLengkap] = React.useState("");
  const [touched, setTouched] = React.useState<{
    namaPenerima?: boolean;
    telepon?: boolean;
    alamatLengkap?: boolean;
  }>({});
  const [serverErrors, setServerErrors] = React.useState<AddressErrors>({});
  const [bannerError, setBannerError] = React.useState<{
    code?: string;
    message: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  function validateClient(): AddressErrors {
    const errors: AddressErrors = {};
    if (namaPenerima.trim().length === 0) {
      errors.namaPenerima = "Nama penerima wajib diisi";
    }
    const cleanPhone = telepon.trim();
    if (cleanPhone.length < 8) {
      errors.telepon = "Nomor telepon minimal 8 karakter";
    } else if (!PHONE_REGEX.test(cleanPhone)) {
      errors.telepon = "Format nomor telepon tidak valid";
    }
    if (alamatLengkap.trim().length < 5) {
      errors.alamatLengkap = "Alamat lengkap minimal 5 karakter";
    }
    return errors;
  }

  const clientErrors = validateClient();

  function getFieldError(field: keyof AddressErrors): string | undefined {
    if (serverErrors[field]) return serverErrors[field];
    if (touched[field]) return clientErrors[field];
    return undefined;
  }

  function getFieldState(
    field: keyof AddressErrors,
    value: string
  ): "default" | "valid" | "error" {
    if (getFieldError(field)) return "error";
    if (touched[field] && value.trim().length > 0 && !clientErrors[field]) {
      return "valid";
    }
    return "default";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;

    setTouched({
      namaPenerima: true,
      telepon: true,
      alamatLengkap: true,
    });
    setServerErrors({});
    setBannerError(null);

    const errors = validateClient();
    if (Object.keys(errors).length > 0) {
      setBannerError({
        message: "Lengkapi alamat pengiriman terlebih dahulu.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiFetch<CheckoutResponseData>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          alamat: {
            namaPenerima: namaPenerima.trim(),
            telepon: telepon.trim(),
            alamatLengkap: alamatLengkap.trim(),
          },
        }),
      });

      if (!res.success) {
        if (res.error.code === "UNAUTHORIZED") {
          router.push("/login?next=/checkout");
          return;
        }

        setBannerError({
          code: res.error.code,
          message: res.error.message,
        });

        const details = res.error.details;
        if (details) {
          const nextFieldErrors: AddressErrors = {};
          const namaErr =
            details["alamat.namaPenerima"] ?? details.namaPenerima;
          const telErr = details["alamat.telepon"] ?? details.telepon;
          const alamatErr =
            details["alamat.alamatLengkap"] ?? details.alamatLengkap;

          if (Array.isArray(namaErr) && namaErr[0]) {
            nextFieldErrors.namaPenerima = String(namaErr[0]);
          }
          if (Array.isArray(telErr) && telErr[0]) {
            nextFieldErrors.telepon = String(telErr[0]);
          }
          if (Array.isArray(alamatErr) && alamatErr[0]) {
            nextFieldErrors.alamatLengkap = String(alamatErr[0]);
          }
          setServerErrors(nextFieldErrors);
        }

        showToast({
          type: "error",
          message: res.error.message,
        });
        return;
      }

      setCartQty(0);
      router.replace(`/pesanan/${res.data.id}?created=1`);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#F8FAFC]">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3.5">
        <Link
          href="/keranjang"
          aria-label="Kembali ke keranjang"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div className="min-w-0">
          <h1 className="font-heading truncate text-base font-bold text-[#0F172A]">
            Checkout &amp; Alamat Pengiriman
          </h1>
          <p className="text-[11px] text-slate-500">
            Lengkapi alamat penerima sebelum membuat pesanan
          </p>
        </div>
      </header>

      <form
        id="checkout-form"
        onSubmit={handleSubmit}
        noValidate
        className="flex-1 space-y-3.5 p-4 pb-6"
      >
        {bannerError && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs text-[#DC2626]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Checkout Tidak Dapat Diproses</p>
                <p className="mt-0.5">{bannerError.message}</p>
                {bannerError.code === "INSUFFICIENT_STOCK" && (
                  <Link
                    href="/keranjang"
                    className="mt-2 inline-flex rounded-lg bg-[#DC2626] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-red-700"
                  >
                    Kembali ke Keranjang
                  </Link>
                )}
                {bannerError.code === "EMPTY_CART" && (
                  <Link
                    href="/"
                    className="mt-2 inline-flex rounded-lg bg-[#EA580C] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#C2410C]"
                  >
                    Lihat Katalog Produk
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#EA580C]" />
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Alamat Pengiriman Wajib
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="checkout-nama"
                className="mb-1 block text-xs font-semibold text-[#0F172A]"
              >
                Nama Penerima <span className="text-[#DC2626]">*</span>
              </label>
              <Input
                id="checkout-nama"
                name="namaPenerima"
                type="text"
                autoComplete="name"
                placeholder="Nama lengkap penerima"
                value={namaPenerima}
                state={getFieldState("namaPenerima", namaPenerima)}
                onChange={(e) => {
                  setNamaPenerima(e.target.value);
                  setServerErrors((prev) => ({
                    ...prev,
                    namaPenerima: undefined,
                  }));
                }}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, namaPenerima: true }))
                }
              />
              {getFieldError("namaPenerima") && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {getFieldError("namaPenerima")}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-telepon"
                className="mb-1 block text-xs font-semibold text-[#0F172A]"
              >
                Nomor Telepon / WhatsApp{" "}
                <span className="text-[#DC2626]">*</span>
              </label>
              <Input
                id="checkout-telepon"
                name="telepon"
                type="tel"
                autoComplete="tel"
                placeholder="081234567890"
                value={telepon}
                state={getFieldState("telepon", telepon)}
                onChange={(e) => {
                  setTelepon(e.target.value);
                  setServerErrors((prev) => ({ ...prev, telepon: undefined }));
                }}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, telepon: true }))
                }
              />
              {getFieldError("telepon") && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {getFieldError("telepon")}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="checkout-alamat"
                className="mb-1 block text-xs font-semibold text-[#0F172A]"
              >
                Alamat Lengkap <span className="text-[#DC2626]">*</span>
              </label>
              <Textarea
                id="checkout-alamat"
                name="alamatLengkap"
                rows={3}
                placeholder="Jl. Melati No. 12, Bandung (patokan/catatan alamat)"
                value={alamatLengkap}
                state={getFieldState("alamatLengkap", alamatLengkap)}
                onChange={(e) => {
                  setAlamatLengkap(e.target.value);
                  setServerErrors((prev) => ({
                    ...prev,
                    alamatLengkap: undefined,
                  }));
                }}
                onBlur={() =>
                  setTouched((prev) => ({ ...prev, alamatLengkap: true }))
                }
              />
              {getFieldError("alamatLengkap") && (
                <p className="mt-1 text-[11px] font-medium text-[#DC2626]">
                  {getFieldError("alamatLengkap")}
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Receipt className="h-4 w-4 text-[#EA580C]" />
              <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
                Ringkasan Item (Snapshot Harga)
              </h2>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              {initialCart.totalQty} unit
            </span>
          </div>

          <ul className="divide-y divide-slate-100 text-xs">
            {initialCart.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#0F172A]">
                    <span className="font-price font-bold text-[#EA580C]">
                      {item.qty}×
                    </span>{" "}
                    {item.product.nama}
                  </p>
                  <p className="font-price text-[11px] text-slate-500">
                    @ {formatRupiah(item.product.harga)}
                  </p>
                </div>
                <span className="font-price shrink-0 font-semibold text-[#0F172A]">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-[#0284C7]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Info Pembayaran &amp; Kurir Toko</p>
            <p className="mt-0.5 text-slate-700">
              Pembayaran dilakukan melalui <strong>COD (Bayar di Tempat)</strong>{" "}
              atau <strong>Transfer Bank Manual</strong> setelah pesanan dibuat.
              Pengiriman ditangani langsung oleh kurir internal toko.
            </p>
          </div>
        </div>

        <p className="px-2 text-center text-[11px] leading-relaxed text-slate-500">
          Gambar produk bersifat ilustratif. Data pelanggan hanya digunakan
          untuk pemrosesan pesanan.
        </p>
      </form>

      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-3.5 shadow-[0_-4px_12px_rgba(15,23,42,0.06)]">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">
            Total Pesanan
          </span>
          <span className="font-price text-lg font-bold text-[#EA580C]">
            {formatRupiah(initialCart.totalHarga)}
          </span>
        </div>

        <Button
          type="submit"
          form="checkout-form"
          size="lg"
          isLoading={isSubmitting}
          className="w-full"
        >
          {!isSubmitting && <ShieldCheck className="h-4 w-4" />}
          <span>Buat Pesanan Sekarang (Status: Pending)</span>
        </Button>
      </div>
    </div>
  );
}
