import type { NextResponse } from "next/server";
import { fail } from "@/lib/api-response";

/**
 * Mem-parse body JSON request secara aman agar JSON rusak mengembalikan 400 VALIDATION_ERROR.
 */
export async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data: unknown = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: fail(400, "VALIDATION_ERROR", "Format body JSON tidak valid"),
    };
  }
}

/**
 * Memvalidasi parameter integer positif dari query string dengan batas min/max.
 */
export function parsePositiveIntParam(
  raw: string | null,
  opts: { defaultValue: number; min?: number; max?: number; field: string }
): { ok: true; value: number } | { ok: false; message: string } {
  const min = opts.min ?? 1;
  const max = opts.max ?? Number.MAX_SAFE_INTEGER;

  if (raw === null || raw.trim() === "") {
    return { ok: true, value: opts.defaultValue };
  }

  if (!/^\d+$/.test(raw.trim())) {
    return {
      ok: false,
      message: `Parameter ${opts.field} harus berupa bilangan bulat`,
    };
  }

  const parsed = Number.parseInt(raw.trim(), 10);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) {
    return {
      ok: false,
      message: `Parameter ${opts.field} harus bernilai antara ${min} dan ${max}`,
    };
  }

  return { ok: true, value: parsed };
}

/**
 * Memastikan path redirect `?next=` aman (relative path non-admin, bukan protocol-relative `//`).
 */
export function isSafeCustomerNextPath(
  next: string | null | undefined
): next is string {
  return (
    typeof next === "string" &&
    next.startsWith("/") &&
    !next.startsWith("//") &&
    !next.startsWith("/admin")
  );
}
