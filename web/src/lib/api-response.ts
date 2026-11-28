import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import type {
  ApiError,
  ApiSuccess,
  ErrorCode,
  PaginationMeta,
} from "@/types/api";

/**
 * Mengembalikan response sukses terstandar sesuai kontrak ApiSuccess<T>.
 */
export function ok<T>(
  data: T,
  message: string,
  options?: { status?: number; meta?: PaginationMeta }
): NextResponse<ApiSuccess<T>> {
  const body: ApiSuccess<T> = {
    success: true,
    message,
    data,
    ...(options?.meta ? { meta: options.meta } : {}),
  };

  return NextResponse.json(body, { status: options?.status ?? 200 });
}

/**
 * Mengembalikan response error terstandar sesuai kontrak ApiError.
 */
export function fail(
  status: number,
  code: ErrorCode,
  message: string,
  details?: Record<string, string[] | unknown>
): NextResponse<ApiError> {
  const body: ApiError = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
    },
  };

  return NextResponse.json(body, { status });
}

/**
 * Mengubah ZodError menjadi map `field -> string[]` untuk `error.details`.
 */
export function zodErrorToDetails(
  error: ZodError
): Record<string, string[]> {
  const details: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!details[key]) {
      details[key] = [];
    }
    details[key].push(issue.message);
  }

  return details;
}
