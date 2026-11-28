"use client";

import * as React from "react";
import Link from "next/link";
import { RotateCcw, Search, Snowflake, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomer } from "@/components/customer/CustomerContext";
import { ProductCard } from "@/components/customer/ProductCard";
import { apiFetch } from "@/lib/api-client";
import { cn } from "@/lib/format";
import type {
  ListProductsResponseData,
  PaginationMeta,
  ProductDTO,
} from "@/types/api";

const QUICK_KEYWORD_CHIPS = [
  "Nugget",
  "Dimsum",
  "Keripik",
  "Risoles",
  "Kentang",
] as const;

export function CatalogClient({
  initialProducts,
  initialMeta,
}: {
  initialProducts: ProductDTO[];
  initialMeta: PaginationMeta;
}) {
  const { user, showToast } = useCustomer();

  const [products, setProducts] = React.useState<ProductDTO[]>(initialProducts);
  const [meta, setMeta] = React.useState<PaginationMeta>(initialMeta);
  const [searchInput, setSearchInput] = React.useState("");
  const [activeQuery, setActiveQuery] = React.useState("");
  const [inStockOnly, setInStockOnly] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  const isFirstRender = React.useRef(true);
  const requestIdRef = React.useRef(0);

  const fetchProducts = React.useCallback(
    async (opts: {
      q: string;
      inStock: boolean;
      page: number;
      append?: boolean;
    }) => {
      const requestId = ++requestIdRef.current;
      if (opts.append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }

      try {
        const params = new URLSearchParams();
        if (opts.q.trim()) params.set("q", opts.q.trim());
        if (opts.inStock) params.set("inStock", "true");
        params.set("page", String(opts.page));
        params.set("limit", "20");

        const res = await apiFetch<ListProductsResponseData>(
          `/api/products?${params.toString()}`,
          { cache: "no-store" }
        );

        if (requestId !== requestIdRef.current) return;

        if (!res.success) {
          showToast({
            type: "error",
            message: res.error.message,
          });
          return;
        }

        if (opts.append) {
          setProducts((prev) => [...prev, ...res.data]);
        } else {
          setProducts(res.data);
        }

        if (res.meta) {
          setMeta(res.meta);
        }
      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [showToast]
  );

  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      setActiveQuery(searchInput.trim());
      void fetchProducts({
        q: searchInput.trim(),
        inStock: inStockOnly,
        page: 1,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, inStockOnly, fetchProducts]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    setActiveQuery(q);
    void fetchProducts({ q, inStock: inStockOnly, page: 1 });
  }

  function handleSelectAll() {
    setSearchInput("");
    setActiveQuery("");
    setInStockOnly(false);
  }

  function handleToggleInStock() {
    setInStockOnly((prev) => !prev);
  }

  function handleQuickChip(keyword: string) {
    if (searchInput.trim().toLowerCase() === keyword.toLowerCase()) {
      setSearchInput("");
      setActiveQuery("");
    } else {
      setSearchInput(keyword);
      setActiveQuery(keyword);
    }
  }

  function handleResetFilters() {
    setSearchInput("");
    setActiveQuery("");
    setInStockOnly(false);
    void fetchProducts({ q: "", inStock: false, page: 1 });
  }

  const isAllActive = !inStockOnly && activeQuery === "";

  return (
    <div className="space-y-3.5">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 px-4 pt-3.5 pb-3 backdrop-blur-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EA580C] to-[#F97316] text-white shadow-xs">
              <Snowflake className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-heading truncate text-base font-bold text-[#0F172A]">
                FrostBite &amp; Snack
              </h1>
              <p className="truncate text-[11px] text-slate-500">
                {user?.role === "CUSTOMER"
                  ? `Halo, ${user.nama}`
                  : "Praktis, Beku Segar & Camilan Renyah"}
              </p>
            </div>
          </div>

          {user ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-[#16A34A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
              <span>Aktif</span>
            </span>
          ) : (
            <Link
              href="/login"
              className="shrink-0 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-[11px] font-semibold text-[#EA580C] hover:bg-orange-100"
            >
              Masuk
            </Link>
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Cari nugget, dimsum, cireng, keripik..."
            aria-label="Cari produk"
            className="h-10 w-full rounded-full border border-slate-200 bg-slate-50 pr-9 pl-9 text-xs text-[#0F172A] placeholder:text-slate-400 outline-none transition-colors focus:border-[#EA580C] focus:bg-white focus:ring-2 focus:ring-orange-500/15"
          />
          {searchInput && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setSearchInput("")}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>

        <div className="no-scrollbar mt-2.5 flex items-center gap-2 overflow-x-auto pb-0.5">
          <button
            type="button"
            onClick={handleSelectAll}
            className={cn(
              "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              isAllActive
                ? "border-[#EA580C] bg-[#EA580C] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            )}
          >
            Semua ({isAllActive ? meta.total : "Reset"})
          </button>

          <button
            type="button"
            onClick={handleToggleInStock}
            className={cn(
              "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              inStockOnly
                ? "border-[#0284C7] bg-[#0284C7] text-white"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            )}
          >
            Stok Tersedia
          </button>

          {QUICK_KEYWORD_CHIPS.map((keyword) => {
            const active =
              activeQuery.toLowerCase() === keyword.toLowerCase();
            return (
              <button
                key={keyword}
                type="button"
                onClick={() => handleQuickChip(keyword)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-[#EA580C] bg-orange-50 text-[#EA580C]"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {keyword}
              </button>
            );
          })}
        </div>
      </header>

      <section className="px-4">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5"
              >
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="mt-2.5 h-4 w-4/5" />
                <Skeleton className="mt-1.5 h-4 w-1/2" />
                <Skeleton className="mt-3 h-8 w-full rounded-lg" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
            <p className="font-heading text-sm font-semibold text-[#0F172A]">
              Produk tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba kata kunci lain atau tampilkan semua produk yang tersedia.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={handleResetFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Filter</span>
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {meta.page < meta.totalPages && (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  className="w-full"
                  isLoading={isLoadingMore}
                  onClick={() =>
                    fetchProducts({
                      q: activeQuery,
                      inStock: inStockOnly,
                      page: meta.page + 1,
                      append: true,
                    })
                  }
                >
                  Muat Lebih Banyak
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <footer className="px-4 pt-1 pb-3">
        <p className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-[11px] leading-relaxed text-slate-500">
          Gambar produk bersifat ilustratif. Data pelanggan hanya digunakan
          untuk pemrosesan pesanan.
        </p>
      </footer>
    </div>
  );
}
