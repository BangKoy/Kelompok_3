"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { OrderStatusBadge } from "@/components/shared/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCustomer } from "@/components/customer/CustomerContext";
import { OrderProgressStepper } from "@/components/customer/OrderProgressStepper";
import { apiFetch } from "@/lib/api-client";
import { cn, formatRupiah, formatTanggalId } from "@/lib/format";
import type {
  ListMyOrdersResponseData,
  OrderStatus,
  OrderSummaryDTO,
  PaginationMeta,
} from "@/types/api";

const STATUS_TABS: { value: "ALL" | OrderStatus; label: string }[] = [
  { value: "ALL", label: "Semua" },
  { value: "PENDING", label: "Pending" },
  { value: "DIPROSES", label: "Diproses" },
  { value: "DIKIRIM", label: "Dikirim" },
  { value: "SELESAI", label: "Selesai" },
];

export function OrdersListClient({
  initialOrders,
  initialMeta,
}: {
  initialOrders: OrderSummaryDTO[];
  initialMeta: PaginationMeta;
}) {
  const router = useRouter();
  const { showToast } = useCustomer();

  const [orders, setOrders] = React.useState<OrderSummaryDTO[]>(initialOrders);
  const [meta, setMeta] = React.useState<PaginationMeta>(initialMeta);
  const [selectedStatus, setSelectedStatus] = React.useState<
    "ALL" | OrderStatus
  >("ALL");
  const [isLoading, setIsLoading] = React.useState(false);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);

  async function loadOrders(opts: {
    status: "ALL" | OrderStatus;
    page: number;
    append?: boolean;
  }) {
    if (opts.append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    try {
      const params = new URLSearchParams();
      if (opts.status !== "ALL") params.set("status", opts.status);
      params.set("page", String(opts.page));
      params.set("limit", "20");

      const res = await apiFetch<ListMyOrdersResponseData>(
        `/api/orders?${params.toString()}`,
        { cache: "no-store" }
      );

      if (!res.success) {
        if (res.error.code === "UNAUTHORIZED") {
          router.push("/login?next=/pesanan");
          return;
        }
        showToast({ type: "error", message: res.error.message });
        return;
      }

      if (opts.append) {
        setOrders((prev) => [...prev, ...res.data]);
      } else {
        setOrders(res.data);
      }

      if (res.meta) {
        setMeta(res.meta);
      }
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }

  function handleSelectStatus(status: "ALL" | OrderStatus) {
    setSelectedStatus(status);
    void loadOrders({ status, page: 1 });
  }

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="font-heading text-lg font-bold text-[#0F172A]">
              Pesanan Saya (Riwayat)
            </h1>
            <p className="text-[11px] text-slate-500">
              Diurutkan dari terbaru
            </p>
          </div>
          <Badge variant="orange" className="shrink-0">
            {meta.total} Transaksi
          </Badge>
        </div>

        <div className="no-scrollbar mt-3 flex items-center gap-2 overflow-x-auto pb-0.5">
          {STATUS_TABS.map((tab) => {
            const active = selectedStatus === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleSelectStatus(tab.value)}
                className={cn(
                  "shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-[#EA580C] bg-[#EA580C] text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      <div className="flex-1 p-4">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 bg-white p-4"
              >
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="mt-2 h-3 w-1/3" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-3 h-5 w-1/2" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#EA580C]">
              <Package className="h-7 w-7" />
            </div>
            <h2 className="font-heading mt-4 text-base font-bold text-[#0F172A]">
              Belum ada pesanan
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {selectedStatus === "ALL"
                ? "Pesanan yang sudah Anda checkout akan muncul di sini."
                : "Tidak ada pesanan dengan status tersebut."}
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-xs font-semibold text-white hover:bg-[#C2410C]"
            >
              Mulai Belanja
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <article
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-price truncate text-xs font-bold text-[#0F172A]">
                      #{order.id}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {formatTanggalId(order.createdAt)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} className="shrink-0" />
                </div>

                <div className="mt-3">
                  <OrderProgressStepper status={order.status} />
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-[11px] text-slate-500">
                      {order.itemCount} item produk
                    </p>
                    <p className="font-price text-sm font-bold text-[#EA580C]">
                      {formatRupiah(order.total)}
                    </p>
                  </div>

                  <Link
                    href={`/pesanan/${order.id}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:border-[#EA580C] hover:text-[#EA580C]"
                  >
                    <span>Detail</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}

            {meta.page < meta.totalPages && (
              <div className="pt-1">
                <Button
                  variant="outline"
                  className="w-full"
                  isLoading={isLoadingMore}
                  onClick={() =>
                    loadOrders({
                      status: selectedStatus,
                      page: meta.page + 1,
                      append: true,
                    })
                  }
                >
                  Muat Lebih Banyak
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
