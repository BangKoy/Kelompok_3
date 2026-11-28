import { z } from "zod";
import { adminRoute, invalidInput, orderStatusSchema, type AdminIdContext } from "@/lib/admin-api";
import { fail, ok } from "@/lib/api-response";
import { adminOrderDetailInclude, toAdminOrderDetailDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody } from "@/lib/request";
import { ORDER_STATUS_FLOW, type OrderStatus } from "@/types/api";

const statusUpdate = z.object({ status: orderStatusSchema });

export const PATCH = adminRoute(async (request: Request, { params }: AdminIdContext) => {
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = statusUpdate.safeParse(body.data);
  if (!parsed.success) return invalidInput(parsed.error);
  const { id } = await params;
  const requestedStatus = parsed.data.status;

  // Match the predecessor in the UPDATE itself to reject stale/double submissions.
  const previousStatus = (Object.keys(ORDER_STATUS_FLOW) as OrderStatus[])
    .find((status) => ORDER_STATUS_FLOW[status] === requestedStatus);
  return prisma.$transaction(async (tx) => {
    if (previousStatus) {
      const { count } = await tx.order.updateMany({
        where: { id, status: previousStatus },
        data: { status: requestedStatus },
      });
      if (count === 1) {
        const order = await tx.order.findUniqueOrThrow({ where: { id }, include: adminOrderDetailInclude });
        return ok(toAdminOrderDetailDTO(order), "Status pesanan berhasil diperbarui");
      }
    }

    const order = await tx.order.findUnique({ where: { id }, select: { status: true } });
    if (!order) return fail(404, "NOT_FOUND", "Pesanan tidak ditemukan");
    return fail(422, "INVALID_STATUS_TRANSITION", "Transisi status pesanan tidak valid", {
      currentStatus: order.status,
      requestedStatus,
      allowedNextStatus: ORDER_STATUS_FLOW[order.status],
    });
  });
});
