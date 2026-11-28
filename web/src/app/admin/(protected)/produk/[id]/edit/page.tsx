import { notFound } from "next/navigation";
import { PageHeading } from "@/components/admin/AdminList";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/admin-session";
import { toAdminProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireAdminPage(`/admin/produk/${encodeURIComponent(id)}/edit`);
  const product = await prisma.product.findUnique({ where: { id, deletedAt: null } });
  if (!product) notFound();
  return <div className="space-y-3.5">
    <PageHeading title="Ubah Produk" subtitle="Ubah informasi produk atau ganti foto." back="/admin/produk" />
    <ProductForm key={id} product={toAdminProductDTO(product)} />
  </div>;
}
