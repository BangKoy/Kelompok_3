import { PageHeading } from "@/components/admin/AdminList";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdminPage } from "@/lib/admin-session";

export default async function NewProductPage() {
  await requireAdminPage("/admin/produk/baru");
  return <div className="space-y-3.5">
    <PageHeading title="Tambah Produk" subtitle="Isi data dan unggah foto produk baru." back="/admin/produk" />
    <ProductForm />
  </div>;
}
