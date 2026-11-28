import { z } from "zod";
import { Prisma } from "@prisma/client";
import { fail, ok, zodErrorToDetails } from "@/lib/api-response";
import { requireRole } from "@/lib/auth";
import { getCartSummaryForUser, toCartTotals } from "@/lib/cart";
import { toCartItemDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody } from "@/lib/request";
import type { AddCartItemResponseData } from "@/types/api";

const addCartItemSchema = z.object({
  productId: z
    .string({ error: "ID produk wajib diisi" })
    .trim()
    .min(1, "ID produk wajib diisi"),
  qty: z
    .number({ error: "Jumlah harus berupa angka" })
    .int("Jumlah harus berupa bilangan bulat")
    .min(1, "Jumlah minimal 1")
    .optional()
    .default(1),
});

class StockLimit extends Error {
  constructor(readonly requestedQty: number, readonly availableStock: number) { super(); }
}

async function addItem(userId: string, productId: string, qty: number) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        const product = await tx.product.findFirst({ where: { id: productId, deletedAt: null }, select: { stok: true } });
        if (!product) return null;
        if (qty > product.stok) throw new StockLimit(qty, product.stok);
        const item = await tx.cartItem.upsert({
          where: { userId_productId: { userId, productId } },
          create: { userId, productId, qty },
          update: { qty: { increment: qty } },
          include: { product: true },
        });
        if (item.qty > item.product.stok) throw new StockLimit(item.qty, item.product.stok);
        return item;
      }, { isolationLevel: "ReadCommitted" });
    } catch (error) {
      if (attempt >= 3 || !(error instanceof Prisma.PrismaClientKnownRequestError) || !["P2002", "P2034"].includes(error.code)) throw error;
    }
  }
}

export async function POST(request: Request) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const bodyResult = await parseJsonBody(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = addCartItemSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Data masukan tidak valid",
        zodErrorToDetails(parsed.error)
      );
    }

    const { productId, qty } = parsed.data;
    const userId = guard.session.userId;

    let saved;
    try {
      saved = await addItem(userId, productId, qty);
    } catch (error) {
      if (!(error instanceof StockLimit)) throw error;
      return fail(409, "INSUFFICIENT_STOCK", `Stok tidak mencukupi. Tersisa ${error.availableStock} unit`, {
        productId, requestedQty: error.requestedQty, availableStock: error.availableStock,
      });
    }
    if (!saved) return fail(404, "NOT_FOUND", "Produk tidak ditemukan");

    const summary = await getCartSummaryForUser(userId);

    return ok<AddCartItemResponseData>(
      {
        item: toCartItemDTO(saved),
        cart: toCartTotals(summary),
      },
      saved.qty !== qty
        ? "Jumlah produk di keranjang diperbarui"
        : "Produk ditambahkan ke keranjang",
      { status: saved.qty === qty ? 201 : 200 }
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
