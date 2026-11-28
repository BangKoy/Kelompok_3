"use client";

import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import type { DeleteAdminProductResponseData } from "@/types/api";
import { AdminConfirm } from "./AdminConfirm";
import { notifyAdmin } from "./AdminToast";

export function DeleteProductDialog({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  return <AdminConfirm destructive title="Konfirmasi Hapus Produk (SAF-2)" trigger="Hapus" confirm="Ya, Hapus Produk" run={async () => {
    const result = await apiFetch<DeleteAdminProductResponseData>(`/api/admin/products/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!result.success) return result.error.message;
    notifyAdmin(result.data.deleteType === "SOFT_DELETE" ? "Produk diarsipkan (soft-delete)" : "Produk dihapus permanen");
    router.refresh();
  }}>
    Apakah Anda yakin ingin menghapus <strong>{name}</strong>? Produk yang pernah dipesan akan diarsipkan agar riwayat pesanan tetap terjaga.
  </AdminConfirm>;
}
