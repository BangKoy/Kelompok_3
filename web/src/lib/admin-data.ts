import type { Prisma } from "@prisma/client";
import { adminOrderDetailInclude, adminOrderSummaryInclude, toAdminOrderDetailDTO, toAdminOrderSummaryDTO, toAdminProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { AdminCustomerDTO, DashboardSummaryDTO, OrderStatus } from "@/types/api";

const newest = [{ createdAt: "desc" }, { id: "desc" }] as const;
type ListQuery = { q: string; page: number; limit: number };

export async function getAdminDashboard(recentLimit = 5): Promise<DashboardSummaryDTO> {
  const groupsQuery = prisma.order.groupBy({
    by: ["status"], _count: { _all: true }, _sum: { total: true },
  });
  const [groups, totalPelanggan, recent] = await prisma.$transaction([
    groupsQuery,
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({ take: recentLimit, orderBy: [...newest], include: adminOrderSummaryInclude }),
  ], { isolationLevel: "RepeatableRead" });

  const summary: DashboardSummaryDTO = {
    totalPendapatan: 0,
    totalNilaiSemuaPesanan: 0,
    totalPesanan: 0,
    totalPelanggan,
    pesananPerStatus: { PENDING: 0, DIPROSES: 0, DIKIRIM: 0, SELESAI: 0 },
    pesananTerbaru: recent.map(toAdminOrderSummaryDTO),
  };
  for (const group of groups) {
    const total = group._sum.total ?? 0;
    summary.pesananPerStatus[group.status] = group._count._all;
    summary.totalPesanan += group._count._all;
    summary.totalNilaiSemuaPesanan += total;
    if (group.status === "SELESAI") summary.totalPendapatan = total;
  }
  return summary;
}

export async function listAdminProducts({ q, page, limit, includeDeleted }: ListQuery & { includeDeleted: boolean }) {
  const where: Prisma.ProductWhereInput = {
    ...(includeDeleted ? {} : { deletedAt: null }),
    ...(q ? { nama: { contains: q } } : {}),
  };
  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({ where, orderBy: [...newest], skip: (page - 1) * limit, take: limit }),
    prisma.product.count({ where }),
  ]);
  return { data: products.map(toAdminProductDTO), total };
}

export async function listAdminOrders({ q, status, page, limit }: ListQuery & { status?: OrderStatus }) {
  const where: Prisma.OrderWhereInput = {
    status,
    ...(q ? { OR: [
      { id: { contains: q } }, { user: { nama: { contains: q } } }, { user: { email: { contains: q } } },
    ] } : {}),
  };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({ where, include: adminOrderSummaryInclude, orderBy: [...newest], skip: (page - 1) * limit, take: limit }),
    prisma.order.count({ where }),
  ]);
  return { data: orders.map(toAdminOrderSummaryDTO), total };
}

export async function getAdminOrder(id: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: adminOrderDetailInclude });
  return order ? toAdminOrderDetailDTO(order) : null;
}

export async function listAdminCustomers({ q, page, limit }: ListQuery) {
  const where: Prisma.UserWhereInput = {
    role: "CUSTOMER",
    ...(q ? { OR: [{ nama: { contains: q } }, { email: { contains: q } }] } : {}),
  };
  const [customers, total] = await prisma.$transaction([
    prisma.user.findMany({
      where, select: { id: true, nama: true, email: true, createdAt: true, _count: { select: { orders: true } } },
      orderBy: [...newest], skip: (page - 1) * limit, take: limit,
    }),
    prisma.user.count({ where }),
  ]);
  const data: AdminCustomerDTO[] = customers.map((user) => ({
    id: user.id, nama: user.nama, email: user.email, role: "CUSTOMER",
    createdAt: user.createdAt.toISOString(), jumlahPesanan: user._count.orders,
  }));
  return { data, total };
}
