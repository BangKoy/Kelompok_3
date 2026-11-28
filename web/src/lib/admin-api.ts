import { OrderStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { fail, zodErrorToDetails } from "@/lib/api-response";
import { clearSessionCookie, requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UploadValidationError } from "@/lib/upload";
import type { PaginationMeta } from "@/types/api";

export function adminRoute<Args extends [Request, ...unknown[]]>(
  handler: (...args: Args) => Promise<Response>
) {
  return async (...args: Args): Promise<Response> => {
    try {
      const guard = await requireRole("ADMIN");
      if (!guard.ok) return guard.response;

      const user = await prisma.user.findUnique({
        where: { id: guard.session.userId },
        select: { role: true },
      });
      if (!user) {
        const response = fail(401, "UNAUTHORIZED", "Sesi tidak valid, silakan login kembali");
        clearSessionCookie(response);
        return response;
      }
      if (user.role !== "ADMIN") {
        return fail(403, "FORBIDDEN", "Anda tidak memiliki akses ke fitur ini");
      }

      const response = await handler(...args);
      response.headers.set("Cache-Control", "private, no-store");
      return response;
    } catch (error) {
      if (error instanceof UploadValidationError) {
        return fail(error.status, error.code, error.message);
      }
      console.error("Admin API:", args[0].method, new URL(args[0].url).pathname, error);
      return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
    }
  };
}

export function invalidInput(error: z.ZodError) {
  return fail(400, "VALIDATION_ERROR", "Data masukan tidak valid", zodErrorToDetails(error));
}

export function hasPrismaError(error: unknown, code: string) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;
}

function integerParam(defaultValue: number, max: number) {
  return z.preprocess(
    (value) => {
      if (typeof value !== "string") return value;
      const trimmed = value.trim();
      return !trimmed ? undefined : /^\d+$/.test(trimmed) ? Number(trimmed) : value;
    },
    z.number().int().min(1).max(max).default(defaultValue)
  );
}

export const dashboardQuery = z.object({ recentLimit: integerParam(5, 10) });

export const listQuery = z.object({
  q: z.string().trim().default(""),
  page: integerParam(1, Math.floor(Number.MAX_SAFE_INTEGER / 100)),
  limit: integerParam(20, 100),
});

export const productQuery = listQuery.extend({
  includeDeleted: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
});

export const orderStatusSchema = z.enum(OrderStatus);

export const orderQuery = listQuery.extend({
  status: z.preprocess((value) => value === "" ? undefined : value, orderStatusSchema.optional()),
});

export function paginationMeta(page: number, limit: number, total: number): PaginationMeta {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

export type AdminIdContext = { params: Promise<{ id: string }> };
