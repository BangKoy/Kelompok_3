import { fail, ok } from "@/lib/api-response";
import { clearSessionCookie, getSession } from "@/lib/auth";
import { toUserDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import type { MeResponseData } from "@/types/api";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return fail(401, "UNAUTHORIZED", "Silakan login terlebih dahulu");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      const response = fail(
        401,
        "UNAUTHORIZED",
        "Sesi tidak valid, silakan login kembali"
      );
      clearSessionCookie(response);
      return response;
    }

    return ok<MeResponseData>({ user: toUserDTO(user) }, "Sesi aktif");
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
