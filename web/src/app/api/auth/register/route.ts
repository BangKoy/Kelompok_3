import { Prisma } from "@prisma/client";
import { z } from "zod";
import { fail, ok, zodErrorToDetails } from "@/lib/api-response";
import { attachSessionCookie, hashPassword } from "@/lib/auth";
import { toUserDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody } from "@/lib/request";
import type { RegisterResponseData } from "@/types/api";

const registerSchema = z.object({
  nama: z
    .string({ error: "Nama lengkap wajib diisi" })
    .trim()
    .min(1, "Nama lengkap wajib diisi")
    .max(120, "Nama lengkap maksimal 120 karakter"),
  email: z
    .string({ error: "Alamat email wajib diisi" })
    .trim()
    .toLowerCase()
    .email("Format email tidak valid")
    .max(191, "Alamat email maksimal 191 karakter"),
  password: z
    .string({ error: "Kata sandi wajib diisi" })
    .min(8, "Kata sandi wajib diisi minimal 8 karakter")
    .max(128, "Kata sandi maksimal 128 karakter"),
});

export async function POST(request: Request) {
  try {
    const bodyResult = await parseJsonBody(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = registerSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Data masukan tidak valid",
        zodErrorToDetails(parsed.error)
      );
    }

    const { nama, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return fail(409, "CONFLICT", "Email sudah terdaftar", {
        email: ["Email sudah terdaftar"],
      });
    }

    const passwordHash = await hashPassword(password);

    const created = await prisma.user.create({
      data: {
        nama,
        email,
        passwordHash,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        nama: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    const response = ok<RegisterResponseData>(
      { user: toUserDTO(created) },
      "Registrasi berhasil",
      { status: 201 }
    );
    attachSessionCookie(response, created.id, created.role);
    return response;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return fail(409, "CONFLICT", "Email sudah terdaftar", {
        email: ["Email sudah terdaftar"],
      });
    }
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
