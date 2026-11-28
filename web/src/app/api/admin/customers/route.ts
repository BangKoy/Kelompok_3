import { adminRoute, invalidInput, listQuery, paginationMeta } from "@/lib/admin-api";
import { listAdminCustomers } from "@/lib/admin-data";
import { ok } from "@/lib/api-response";

export const GET = adminRoute(async (request: Request) => {
  const query = listQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return invalidInput(query.error);
  const { data, total } = await listAdminCustomers(query.data);
  return ok(data, "Daftar pelanggan berhasil diambil", {
    meta: paginationMeta(query.data.page, query.data.limit, total),
  });
});
