import { redirect } from "next/navigation";
import { OrdersListClient } from "@/components/customer/OrdersListClient";
import { getSession } from "@/lib/auth";
import { toOrderSummaryDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MyOrdersPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login?next=/pesanan");
  }
  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  const limit = 20;
  const where = { userId: session.userId };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        _count: { select: { items: true } },
      },
    }),
    prisma.order.count({ where }),
  ]);

  return (
    <OrdersListClient
      initialOrders={orders.map(toOrderSummaryDTO)}
      initialMeta={{
        page: 1,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }}
    />
  );
}
