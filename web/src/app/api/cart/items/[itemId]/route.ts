import type { NextRequest } from "next/server";
import { z } from "zod";
import { fail, ok, zodErrorToDetails } from "@/lib/api-response";
import { requireRole } from "@/lib/auth";
import { getCartSummaryForUser, toCartTotals } from "@/lib/cart";
import { toCartItemDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody } from "@/lib/request";
import type {
  DeleteCartItemResponseData,
  UpdateCartItemResponseData,
} from "@/types/api";

const updateCartItemSchema = z.object({
  qty: z
    .number({ error: "Jumlah harus berupa angka" })
    .int("Jumlah harus berupa bilangan bulat")
    .min(0, "Jumlah minimal 0"),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const { itemId } = await context.params;
    const bodyResult = await parseJsonBody(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = updateCartItemSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Data masukan tidak valid",
        zodErrorToDetails(parsed.error)
      );
    }

    const userId = guard.session.userId;
    const { qty } = parsed.data;

    const existing = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        userId,
      },
      include: { product: true },
    });

    if (!existing) {
      return fail(404, "NOT_FOUND", "Item keranjang tidak ditemukan");
    }

    if (qty === 0) {
      await prisma.cartItem.delete({
        where: { id: existing.id },
      });
      const summary = await getCartSummaryForUser(userId);
      return ok<UpdateCartItemResponseData>(
        {
          deleted: true,
          item: null,
          cart: toCartTotals(summary),
        },
        "Produk dihapus dari keranjang"
      );
    }

    if (existing.product.deletedAt !== null) {
      return fail(404, "NOT_FOUND", "Produk sudah tidak tersedia");
    }

    if (qty > existing.product.stok) {
      return fail(
        409,
        "INSUFFICIENT_STOCK",
        `Stok tidak mencukupi. Tersisa ${existing.product.stok} unit`,
        {
          productId: existing.productId,
          requestedQty: qty,
          availableStock: existing.product.stok,
        }
      );
    }

    const updated = await prisma.cartItem.update({
      where: { id: existing.id },
      data: { qty },
      include: { product: true },
    });

    const summary = await getCartSummaryForUser(userId);

    return ok<UpdateCartItemResponseData>(
      {
        deleted: false,
        item: toCartItemDTO(updated),
        cart: toCartTotals(summary),
      },
      "Jumlah produk diperbarui"
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ itemId: string }> }
) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const { itemId } = await context.params;
    const userId = guard.session.userId;

    const existing = await prisma.cartItem.findFirst({
      where: {
        id: itemId,
        userId,
      },
      select: { id: true },
    });

    if (!existing) {
      return fail(404, "NOT_FOUND", "Item keranjang tidak ditemukan");
    }

    await prisma.cartItem.delete({
      where: { id: existing.id },
    });

    const summary = await getCartSummaryForUser(userId);

    return ok<DeleteCartItemResponseData>(
      {
        deletedItemId: existing.id,
        cart: toCartTotals(summary),
      },
      "Item berhasil dihapus dari keranjang"
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
