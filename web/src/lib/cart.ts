import { toCartItemDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { CartSummaryDTO } from "@/types/api";

/**
 * Mengambil ringkasan keranjang aktif milik pelanggan (produk belum soft-delete).
 */
export async function getCartSummaryForUser(
  userId: string
): Promise<CartSummaryDTO> {
  const rows = await prisma.cartItem.findMany({
    where: {
      userId,
      product: { deletedAt: null },
    },
    include: { product: true },
    orderBy: { createdAt: "asc" },
  });

  const items = rows.map(toCartItemDTO);
  let totalQty = 0;
  let totalHarga = 0;

  for (const item of items) {
    totalQty += item.qty;
    totalHarga += item.subtotal;
  }

  return {
    items,
    totalItems: items.length,
    totalQty,
    totalHarga,
  };
}

/**
 * Mengambil total kuantitas item keranjang untuk badge Bottom Nav secara cepat.
 */
export async function getCartTotalQtyForUser(userId: string): Promise<number> {
  const agg = await prisma.cartItem.aggregate({
    where: {
      userId,
      product: { deletedAt: null },
    },
    _sum: { qty: true },
  });

  return agg._sum.qty ?? 0;
}

export function toCartTotals(summary: CartSummaryDTO): {
  totalItems: number;
  totalQty: number;
  totalHarga: number;
} {
  return {
    totalItems: summary.totalItems,
    totalQty: summary.totalQty,
    totalHarga: summary.totalHarga,
  };
}
