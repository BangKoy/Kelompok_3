"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/components/customer/CustomerContext";
import { ProductImage } from "@/components/customer/ProductImage";
import { apiFetch } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import type {
  CartSummaryDTO,
  DeleteCartItemResponseData,
  GetCartResponseData,
  UpdateCartItemResponseData,
} from "@/types/api";

export function CartClient({ initialCart }: { initialCart: CartSummaryDTO }) {
  const router = useRouter();
  const { setCartQty, showToast } = useCustomer();

  const [cart, setCart] = React.useState<CartSummaryDTO>(initialCart);
  const [pendingItemId, setPendingItemId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setCartQty(cart.totalQty);
  }, [cart.totalQty, setCartQty]);

  const reloadCart = React.useCallback(async () => {
    const res = await apiFetch<GetCartResponseData>("/api/cart", {
      cache: "no-store",
    });
    if (res.success) {
      setCart(res.data);
      setCartQty(res.data.totalQty);
    }
  }, [setCartQty]);

  async function handleUpdateQty(itemId: string, nextQty: number) {
    if (pendingItemId) return;
    setPendingItemId(itemId);
    try {
      const res = await apiFetch<UpdateCartItemResponseData>(
        `/api/cart/items/${itemId}`,
        {
          method: "PATCH",
          body: JSON.stringify({ qty: nextQty }),
        }
      );

      if (!res.success) {
        if (res.error.code === "UNAUTHORIZED") {
          router.push("/login?next=/keranjang");
          return;
        }
        showToast({ type: "error", message: res.error.message });
        await reloadCart();
        return;
      }

      if (res.data.deleted) {
        showToast({
          type: "info",
          message: "Produk dihapus dari keranjang.",
        });
      }
      await reloadCart();
    } finally {
      setPendingItemId(null);
    }
  }

  async function handleDeleteItem(itemId: string) {
    if (pendingItemId) return;
    setPendingItemId(itemId);
    try {
      const res = await apiFetch<DeleteCartItemResponseData>(
        `/api/cart/items/${itemId}`,
        { method: "DELETE" }
      );

      if (!res.success) {
        if (res.error.code === "UNAUTHORIZED") {
          router.push("/login?next=/keranjang");
          return;
        }
        showToast({ type: "error", message: res.error.message });
        await reloadCart();
        return;
      }

      showToast({
        type: "info",
        message: "Produk dihapus dari keranjang.",
      });
      await reloadCart();
    } finally {
      setPendingItemId(null);
    }
  }

  const hasOverStockItem = cart.items.some(
    (item) => item.qty > item.product.stok || !item.product.tersedia
  );

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-3.5">
        <div className="min-w-0">
          <h1 className="font-heading text-lg font-bold text-[#0F172A]">
            Keranjang Belanja
          </h1>
          <p className="text-[11px] text-slate-500">
            Tersimpan di akun Anda
          </p>
        </div>
        <Badge variant="amber" className="shrink-0">
          {cart.totalItems} Baris Item
        </Badge>
      </header>

      {cart.items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-[#EA580C]">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <h2 className="font-heading mt-4 text-base font-bold text-[#0F172A]">
            Keranjang belanja Anda masih kosong
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Yuk pilih frozen food dan camilan renyah favoritmu dari katalog
            FrostBite &amp; Snack.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-xs font-semibold text-white hover:bg-[#C2410C]"
          >
            Belanja Sekarang
          </Link>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-3 p-4">
            {cart.items.map((item) => {
              const isPending = pendingItemId === item.id;
              const isOverStock = item.qty > item.product.stok;
              const isAtStockLimit =
                item.product.stok > 0 && item.qty === item.product.stok;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3 shadow-xs"
                >
                  <div className="flex gap-3">
                    <Link
                      href={`/produk/${item.productId}`}
                      className="h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                    >
                      <ProductImage
                        src={item.product.imageUrl}
                        alt={item.product.nama}
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/produk/${item.productId}`}
                          className="font-heading line-clamp-2 text-sm leading-snug font-semibold text-[#0F172A] hover:text-[#EA580C]"
                        >
                          {item.product.nama}
                        </Link>
                        <button
                          type="button"
                          aria-label={`Hapus ${item.product.nama} dari keranjang`}
                          disabled={isPending}
                          onClick={() => handleDeleteItem(item.id)}
                          className="shrink-0 cursor-pointer rounded-lg p-1.5 text-[#DC2626] hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="font-price mt-0.5 text-xs text-slate-500">
                        {formatRupiah(item.product.harga)} / unit
                      </p>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="flex h-8 items-center rounded-lg border border-slate-200 bg-slate-50 px-0.5">
                          <button
                            type="button"
                            aria-label="Kurangi jumlah"
                            disabled={isPending}
                            onClick={() =>
                              handleUpdateQty(item.id, item.qty - 1)
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:text-slate-300"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="font-price w-7 text-center text-xs font-bold text-[#0F172A]">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label="Tambah jumlah"
                            disabled={
                              isPending || item.qty >= item.product.stok
                            }
                            onClick={() =>
                              handleUpdateQty(item.id, item.qty + 1)
                            }
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-slate-700 hover:bg-white disabled:cursor-not-allowed disabled:text-slate-300"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="font-price text-sm font-bold text-[#0F172A]">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {isOverStock ? (
                    <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] font-medium text-[#DC2626]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {item.product.stok === 0
                          ? "Stok produk habis. Hapus item ini sebelum checkout."
                          : `Jumlah melebihi stok tersisa (${item.product.stok} tersedia). Sesuaikan sebelum checkout.`}
                      </span>
                    </div>
                  ) : (
                    isAtStockLimit && (
                      <div className="mt-2.5 flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] font-medium text-amber-800">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                        <span>
                          Batas stok tersedia tercapai (Maks.{" "}
                          {item.product.stok} tersisa)
                        </span>
                      </div>
                    )
                  )}
                </article>
              );
            })}
          </div>

          <div className="sticky bottom-[60px] z-20 border-t border-slate-200 bg-white px-4 py-3.5 shadow-[0_-4px_12px_rgba(15,23,42,0.06)]">
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-slate-600">
                <span>Total Jumlah Barang</span>
                <span className="font-price font-semibold text-[#0F172A]">
                  {cart.totalQty} unit
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#0F172A]">
                  Total Keseluruhan
                </span>
                <span className="font-price text-base font-bold text-[#EA580C]">
                  {formatRupiah(cart.totalHarga)}
                </span>
              </div>
            </div>

            {hasOverStockItem ? (
              <Button disabled size="lg" className="mt-3 w-full">
                Sesuaikan Stok Terlebih Dahulu
              </Button>
            ) : (
              <Link
                href="/checkout"
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
              >
                <span>Lanjut ke Checkout (Isi Alamat)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
