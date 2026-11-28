import { adminRoute, invalidInput, orderQuery, paginationMeta } from "@/lib/admin-api";
import { listAdminOrders } from "@/lib/admin-data";
import { ok } from "@/lib/api-response";

export const GET = adminRoute(async (request: Request) => {
  const query = orderQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return invalidInput(query.error);
  const { data, total } = await listAdminOrders(query.data);
  return ok(data, "Daftar pesanan berhasil diambil", {
    meta: paginationMeta(query.data.page, query.data.limit, total),
  });
});
