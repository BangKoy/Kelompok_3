import { fail, ok } from "@/lib/api-response";
import { requireRole } from "@/lib/auth";
import { getCartSummaryForUser } from "@/lib/cart";
import type { GetCartResponseData } from "@/types/api";

export async function GET() {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const summary = await getCartSummaryForUser(guard.session.userId);
    return ok<GetCartResponseData>(summary, "Keranjang berhasil diambil");
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
