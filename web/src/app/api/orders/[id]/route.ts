import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { requireRole } from "@/lib/auth";
import { toOrderDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { GetMyOrderDetailResponseData } from "@/types/api";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const { id } = await context.params;
    const order = await prisma.order.findFirst({
      where: {
        id,
        userId: guard.session.userId,
      },
      include: { items: true },
    });

    if (!order) {
      return fail(404, "NOT_FOUND", "Pesanan tidak ditemukan");
    }

    return ok<GetMyOrderDetailResponseData>(
      toOrderDTO(order),
      "Detail pesanan berhasil diambil"
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
