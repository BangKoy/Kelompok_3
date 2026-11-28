"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCustomer } from "@/components/customer/CustomerContext";
import { ProductImage } from "@/components/customer/ProductImage";
import { apiFetch } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";
import type { AddCartItemResponseData, ProductDTO } from "@/types/api";

export function ProductCard({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const { user, setCartQty, showToast } = useCustomer();
  const [isAdding, setIsAdding] = React.useState(false);

  const isOutOfStock = product.stok <= 0 || !product.tersedia;

  async function handleQuickAdd() {
    if (isOutOfStock || isAdding) return;

    if (!user) {
      router.push("/login?next=/&info=cart");
      return;
    }

    if (user.role !== "CUSTOMER") {
      showToast({
        type: "error",
        message: "Gunakan akun pelanggan untuk berbelanja.",
      });
      return;
    }

    setIsAdding(true);
    try {
      const res = await apiFetch<AddCartItemResponseData>("/api/cart/items", {
        method: "POST",
        body: JSON.stringify({ productId: product.id, qty: 1 }),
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
        router.push("/login?next=/&info=cart");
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
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <Link
        href={`/produk/${product.id}`}
        className="relative block aspect-square w-full overflow-hidden bg-slate-100"
      >
        <ProductImage src={product.imageUrl} alt={product.nama} />

        {isOutOfStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900/55 p-2">
            <span className="rounded-full bg-[#DC2626] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">
              STOK HABIS
            </span>
          </div>
        ) : (
          <span className="absolute right-2 bottom-2 rounded-full bg-slate-900/75 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
            Stok: {product.stok}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-2.5">
        <Link
          href={`/produk/${product.id}`}
          className="font-heading line-clamp-2 min-h-[2.35rem] text-sm leading-snug font-semibold text-[#0F172A] hover:text-[#EA580C]"
        >
          {product.nama}
        </Link>

        <p className="font-price mt-1.5 text-sm font-bold text-[#EA580C]">
          {formatRupiah(product.harga)}
        </p>

        <div className="mt-auto pt-2.5">
          {isOutOfStock ? (
            <Button
              size="sm"
              variant="secondary"
              disabled
              className="w-full text-xs"
            >
              Stok Habis
            </Button>
          ) : (
            <Button
              size="sm"
              className="w-full text-xs"
              isLoading={isAdding}
              onClick={handleQuickAdd}
            >
              {!isAdding && <Plus className="h-3.5 w-3.5" />}
              <span>Keranjang</span>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
