import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  MapPin,
  PackageCheck,
} from "lucide-react";
import { OrderStatusBadge } from "@/components/shared/OrderStatusBadge";
import { Badge } from "@/components/ui/badge";
import { OrderProgressStepper } from "@/components/customer/OrderProgressStepper";
import { getSession } from "@/lib/auth";
import { formatRupiah, formatTanggalId } from "@/lib/format";
import { toOrderDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const session = await getSession();

  if (!session) {
    redirect(`/login?next=${encodeURIComponent(`/pesanan/${id}`)}`);
  }
  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const dbOrder = await prisma.order.findFirst({
    where: {
      id,
      userId: session.userId,
    },
    include: {
      items: true,
    },
  });

  if (!dbOrder) {
    notFound();
  }

  const order = toOrderDTO(dbOrder);
  const isCreated = (await searchParams).created === "1";

  return (
    <div className="flex min-h-[calc(100dvh-64px)] flex-col bg-[#F8FAFC]">
      {!isCreated && (
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3.5">
          <Link
            href="/pesanan"
            aria-label="Kembali ke daftar pesanan"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="font-heading truncate text-base font-bold text-[#0F172A]">
              Detail Pesanan
            </h1>
            <p className="font-price truncate text-[11px] text-slate-500">
              #{order.id}
            </p>
          </div>
        </header>
      )}

      <div className="space-y-3.5 p-4">
        {isCreated && (
          <section className="rounded-2xl border border-emerald-200 bg-white p-5 text-center shadow-xs">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-[#16A34A]">
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <Badge variant="emerald" className="mt-3">
              Keranjang Dikosongkan &amp; Stok Dikurangi
            </Badge>

            <h1 className="font-heading mt-2.5 text-xl font-bold text-[#0F172A]">
              Pesanan Berhasil Dibuat!
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Terima kasih, pesanan Anda telah tercatat dan menunggu diproses
              oleh Admin toko.
            </p>
          </section>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                ID Pesanan
              </p>
              <p className="font-price mt-0.5 truncate text-sm font-bold text-[#0F172A]">
                #{order.id}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {formatTanggalId(order.createdAt)}
              </p>
            </div>
            <OrderStatusBadge status={order.status} className="shrink-0" />
          </div>

          <div className="mt-4">
            <OrderProgressStepper status={order.status} />
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2.5 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#EA580C]" />
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Alamat Pengiriman
            </h2>
          </div>

          <div className="space-y-1 text-xs text-slate-700">
            <p className="font-semibold text-[#0F172A]">
              {order.alamat.namaPenerima}
            </p>
            <p className="font-price text-slate-600">{order.alamat.telepon}</p>
            <p className="leading-relaxed text-slate-600">
              {order.alamat.alamatLengkap}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3 flex items-center gap-2">
            <PackageCheck className="h-4 w-4 text-[#EA580C]" />
            <h2 className="font-heading text-sm font-semibold text-[#0F172A]">
              Rincian Pesanan &amp; Pembayaran
            </h2>
          </div>

          <ul className="divide-y divide-slate-100 text-xs">
            {order.items.map((item) => (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 py-2.5 first:pt-0"
              >
                <div className="min-w-0">
                  <p className="font-medium text-[#0F172A]">
                    {item.namaProduk}
                  </p>
                  <p className="font-price mt-0.5 text-[11px] text-slate-500">
                    {item.qty} × {formatRupiah(item.hargaSatuan)}
                  </p>
                </div>
                <span className="font-price shrink-0 font-semibold text-[#0F172A]">
                  {formatRupiah(item.subtotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
            <span className="text-xs font-semibold text-[#0F172A]">
              Total Pesanan
            </span>
            <span className="font-price text-base font-bold text-[#EA580C]">
              {formatRupiah(order.total)}
            </span>
          </div>
        </section>

        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
          <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
          <div>
            <p className="font-semibold">Instruksi Pembayaran Manual</p>
            <p className="mt-0.5">
              Siapkan uang tunai{" "}
              <span className="font-price font-bold">
                {formatRupiah(order.total)}
              </span>{" "}
              saat kurir toko tiba (COD) atau selesaikan transfer manual sesuai
              konfirmasi admin toko.
            </p>
          </div>
        </div>

        {isCreated && (
          <div className="space-y-2.5 pt-1">
            <Link
              href="/pesanan"
              className="flex h-11 w-full items-center justify-center rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-white hover:bg-[#C2410C]"
            >
              Lihat Status di &apos;Pesanan Saya&apos;
            </Link>
            <Link
              href="/"
              className="flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-[#0F172A] hover:bg-slate-50"
            >
              Kembali ke Katalog Produk
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
