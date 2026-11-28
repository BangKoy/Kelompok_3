import { adminRoute, type AdminIdContext } from "@/lib/admin-api";
import { getAdminOrder } from "@/lib/admin-data";
import { fail, ok } from "@/lib/api-response";

export const GET = adminRoute(async (_request: Request, { params }: AdminIdContext) => {
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) return fail(404, "NOT_FOUND", "Pesanan tidak ditemukan");
  return ok(order, "Detail pesanan berhasil diambil");
});
