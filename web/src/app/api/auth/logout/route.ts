import { fail, ok } from "@/lib/api-response";
import { clearSessionCookie } from "@/lib/auth";

export async function POST() {
  try {
    const response = ok<null>(null, "Logout berhasil");
    clearSessionCookie(response);
    return response;
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
