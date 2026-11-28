import { adminRoute, dashboardQuery, invalidInput } from "@/lib/admin-api";
import { getAdminDashboard } from "@/lib/admin-data";
import { ok } from "@/lib/api-response";

export const GET = adminRoute(async (request: Request) => {
  const query = dashboardQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return invalidInput(query.error);

  return ok(await getAdminDashboard(query.data.recentLimit), "Ringkasan dashboard berhasil diambil");
});
