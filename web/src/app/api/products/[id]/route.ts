import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { toProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { GetProductResponseData } from "@/types/api";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await prisma.product.findFirst({
      where: {
        id,
        deletedAt: null,
      },
    });

    if (!product) {
      return fail(404, "NOT_FOUND", "Produk tidak ditemukan");
    }

    return ok<GetProductResponseData>(
      toProductDTO(product),
      "Detail produk berhasil diambil"
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
