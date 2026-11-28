import { adminRoute, hasPrismaError, type AdminIdContext } from "@/lib/admin-api";
import { parseUpdateProduct } from "@/lib/admin-products";
import { fail, ok } from "@/lib/api-response";
import { toAdminProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { discardProductUpload, saveProductImage } from "@/lib/upload";
import type { DeleteAdminProductResponseData } from "@/types/api";

const notFound = () => fail(404, "NOT_FOUND", "Produk tidak ditemukan");

export const PATCH = adminRoute(async (request: Request, { params }: AdminIdContext) => {
  const { id } = await params;
  const parsed = await parseUpdateProduct(request);
  if (!parsed.ok) return parsed.response;
  const { image, ...fields } = parsed.data;
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return notFound();
  if (!image && !Object.keys(fields).length) {
    return ok(toAdminProductDTO(existing), "Produk berhasil diperbarui");
  }

  const imageUrl = image ? await saveProductImage(image) : undefined;
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { ...fields, ...(imageUrl ? { imageUrl } : {}) },
    });
    return ok(toAdminProductDTO(product), "Produk berhasil diperbarui");
  } catch (error) {
    if (imageUrl) await discardProductUpload(imageUrl).catch(console.error);
    if (hasPrismaError(error, "P2025")) return notFound();
    throw error;
  }
});

export const DELETE = adminRoute(async (_request: Request, { params }: AdminIdContext) => {
  const { id } = await params;
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await prisma.$transaction(async (tx): Promise<DeleteAdminProductResponseData | null> => {
        const product = await tx.product.findUnique({ where: { id }, select: { deletedAt: true } });
        if (!product || product.deletedAt) return null;

        await tx.cartItem.deleteMany({ where: { productId: id } });
        const hasOrders = await tx.orderItem.findFirst({ where: { productId: id }, select: { id: true } });
        if (hasOrders) {
          const deletedAt = new Date();
          await tx.product.update({ where: { id }, data: { deletedAt } });
          return { id, deleteType: "SOFT_DELETE", deletedAt: deletedAt.toISOString() };
        }
        await tx.product.delete({ where: { id } });
        return { id, deleteType: "HARD_DELETE", deletedAt: null };
      }, { isolationLevel: "Serializable" });
      return result ? ok(result, "Produk berhasil dihapus") : notFound();
    } catch (error) {
      // Checkout or another delete can contend for the same product/cart rows.
      if (attempt >= 2 || !hasPrismaError(error, "P2034")) throw error;
    }
  }
});
