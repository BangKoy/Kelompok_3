"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, Snowflake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/components/customer/CustomerContext";
import { ProductImage } from "@/components/customer/ProductImage";
import { apiFetch } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import type { AddCartItemResponseData, ProductDTO } from "@/types/api";

export function ProductDetailClient({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { user, setCartQty, showToast } = useCustomer();

  const isOutOfStock = product.stok <= 0 || !product.tersedia;
  const [qty, setQty] = React.useState(1);
  const [isAdding, setIsAdding] = React.useState(false);

  function decrement() {
    setQty((prev) => Math.max(1, prev - 1));
  }

  function increment() {
    setQty((prev) => Math.min(product.stok, prev + 1));
  }

  async function handleAddToCart() {
    if (isOutOfStock || isAdding) return;

    if (!user) {
      router.push(`/login?next=/produk/${product.id}&info=cart`);
      return;
    }

    if (user.role !== "CUSTOMER") {
      showToast({
        type: "error",
        message: "Gunakan akun pelanggan untuk menambahkan ke keranjang.",
      });
      return;
    }

    setIsAdding(true);
    try {
      const res = await apiFetch<AddCartItemResponseData>("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({ productId: product.id, qty }),
      });

      if (res.success) {
        setCartQty(res.data.cart.totalQty);
        showToast({
          type: "success",
          message: "Berhasil ditambahkan ke keranjang!",
          actionLabel: "Lihat",
          actionHref: "/keranjang",
        });
        return;
      }

      if (res.error.code === "UNAUTHORIZED") {
        router.push(`/login?next=/produk/${product.id}&info=cart`);
        return;
      }

      showToast({
        type: "error",
        message: res.error.message,
      });
    } finally {
      setIsAdding(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <ProductImage src={product.imageUrl} alt={product.nama} />

        <Link
          href="/"
          aria-label="Kembali ke katalog"
          className="absolute top-3 left-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#0F172A] shadow-sm backdrop-blur-xs hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>

        {isOutOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/55">
            <span className="rounded-full bg-[#DC2626] px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-sm">
              STOK HABIS
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 space-y-4 px-4 py-4 pb-28">
        <div>
          <Badge variant="cyan" className="gap-1">
            <Snowflake className="h-3 w-3" />
            <span>FrostBite &amp; Snack</span>
          </Badge>

          <div className="mt-2.5 flex items-start justify-between gap-3">
            <h1 className="font-heading text-xl leading-snug font-bold text-[#0F172A]">
              {product.nama}
            </h1>
            <Badge
              variant={isOutOfStock ? "red" : "emerald"}
              className="shrink-0"
            >
              {isOutOfStock ? "Stok Habis" : `Stok: ${product.stok}`}
            </Badge>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                HARGA SATUAN (IDR)
              </p>
              <p className="font-price mt-0.5 text-xl font-bold text-[#EA580C]">
                {formatRupiah(product.harga)}
              </p>
            </div>
            <p className="text-right text-[11px] font-medium text-slate-600">
              {isOutOfStock
                ? "Stok saat ini kosong"
                : `Maks. Pembelian: ${product.stok}`}
            </p>
          </div>
        </div>

        <section>
          <h2 className="font-heading text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Deskripsi Produk
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed whitespace-pre-line text-slate-700">
            {product.deskripsi || "Tidak ada deskripsi tambahan untuk produk ini."}
          </p>
        </section>

        <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-[#0284C7]">
            Saran Penyimpanan &amp; Penyajian
          </p>
          <p className="mt-0.5">
            Simpan produk beku pada suhu freezer (-18°C) agar kesegaran dan
            kerenyahan tetap terjaga hingga siap disajikan.
          </p>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white px-4 py-3 shadow-[0_-4px_12px_rgba(15,23,42,0.06)]">
        {isOutOfStock ? (
          <Button variant="secondary" size="lg" disabled className="w-full">
            Stok Habis
          </Button>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-1">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={decrement}
                disabled={qty <= 1 || isAdding}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-price w-8 text-center text-sm font-bold text-[#0F172A]">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={increment}
                disabled={qty >= product.stok || isAdding}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:text-slate-300"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <Button
              size="lg"
              className="min-w-0 flex-1 text-xs sm:text-sm"
              isLoading={isAdding}
              onClick={handleAddToCart}
            >
              <span className="truncate">
                + Tambah • {formatRupiah(product.harga * qty)}
              </span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
