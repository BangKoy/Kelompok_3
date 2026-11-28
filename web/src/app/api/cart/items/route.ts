import { z } from "zod";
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

    const product = await prisma.product.findFirst({
      where: {
        id: productId,
        deletedAt: null,
      },
    });

    if (!product) {
      return fail(404, "NOT_FOUND", "Produk tidak ditemukan");
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    const newQty = (existing?.qty ?? 0) + qty;
    if (newQty > product.stok) {
      return fail(
        409,
        "INSUFFICIENT_STOCK",
        product.stok === 0
          ? "Stok produk sedang habis"
          : `Stok tidak mencukupi. Tersisa ${product.stok} unit`,
        {
          productId: product.id,
          requestedQty: newQty,
          availableStock: product.stok,
        }
      );
    }

    const saved = existing
      ? await prisma.cartItem.update({
          where: { id: existing.id },
          data: { qty: newQty },
          include: { product: true },
        })
      : await prisma.cartItem.create({
          data: {
            userId,
            productId,
            qty: newQty,
          },
          include: { product: true },
        });

    const summary = await getCartSummaryForUser(userId);

    return ok<AddCartItemResponseData>(
      {
        item: toCartItemDTO(saved),
        cart: toCartTotals(summary),
      },
      existing
        ? "Jumlah produk di keranjang diperbarui"
        : "Produk ditambahkan ke keranjang",
      { status: existing ? 200 : 201 }
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
