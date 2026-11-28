import Link from "next/link";
import { redirect } from "next/navigation";
import { ShoppingBag } from "lucide-react";
import { CheckoutClient } from "@/components/customer/CheckoutClient";
import { getSession } from "@/lib/auth";
import { getCartSummaryForUser } from "@/lib/cart";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/checkout");
  }
  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const [cart, user] = await Promise.all([
    getCartSummaryForUser(session.userId),
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { nama: true },
    }),
  ]);

  if (cart.items.length === 0) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-[#EA580C]">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="font-heading mt-4 text-lg font-bold text-[#0F172A]">
          Keranjang masih kosong
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
          Tambahkan produk ke keranjang terlebih dahulu sebelum melakukan
          checkout.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#EA580C] px-5 text-xs font-semibold text-white hover:bg-[#C2410C]"
        >
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  return (
    <CheckoutClient
      initialCart={cart}
      defaultRecipientName={user?.nama ?? ""}
    />
  );
}
