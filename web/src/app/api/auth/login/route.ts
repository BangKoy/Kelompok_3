import { z } from "zod";
import { fail, ok, zodErrorToDetails } from "@/lib/api-response";
import { attachSessionCookie, verifyPassword } from "@/lib/auth";
import { toUserDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody } from "@/lib/request";
import type { LoginResponseData } from "@/types/api";

const loginSchema = z.object({
  email: z
    .string({ error: "Alamat email wajib diisi" })
    .trim()
    .toLowerCase()
    .email("Format email tidak valid"),
  password: z
    .string({ error: "Kata sandi wajib diisi" })
    .min(1, "Kata sandi wajib diisi"),
});

export async function POST(request: Request) {
  try {
    const bodyResult = await parseJsonBody(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = loginSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Data masukan tidak valid",
        zodErrorToDetails(parsed.error)
      );
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        nama: true,
        email: true,
        passwordHash: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return fail(401, "UNAUTHORIZED", "Email atau kata sandi salah");
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      return fail(401, "UNAUTHORIZED", "Email atau kata sandi salah");
    }

    const redirectTo: "/" | "/admin" = user.role === "ADMIN" ? "/admin" : "/";

    const response = ok<LoginResponseData>(
      {
        user: toUserDTO(user),
        redirectTo,
      },
      "Login berhasil"
    );
    attachSessionCookie(response, user.id, user.role);
    return response;
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
