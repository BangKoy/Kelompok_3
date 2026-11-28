import type { ApiResponse } from "@/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/**
 * Helper fetch klien bersama untuk tim Frontend.
 * Otomatis menyertakan cookie sesi (`credentials: "include"`) dan mendukung
 * NEXT_PUBLIC_API_BASE_URL (mis. Prism mock server di http://localhost:4010).
 */
export async function apiFetch<T>(
  path: string,
  init?: RequestInit
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${path}`;
  const isFormData =
    typeof FormData !== "undefined" && init?.body instanceof FormData;

  const headers = new Headers(init?.headers);
  if (!isFormData && init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });

  return (await res.json()) as ApiResponse<T>;
}
