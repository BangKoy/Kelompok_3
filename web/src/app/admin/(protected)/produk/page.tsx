import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPagination, AdminSearch, EmptyAdminList, PageHeading, type AdminSearchParams } from "@/components/admin/AdminList";
import { DeleteProductDialog } from "@/components/admin/DeleteProductDialog";
import { adminCard, adminLink } from "@/components/admin/styles";
import { ProductImage } from "@/components/customer/ProductImage";
import { productQuery } from "@/lib/admin-api";
import { listAdminProducts } from "@/lib/admin-data";
import { requireAdminPage } from "@/lib/admin-session";
import { cn, formatRupiah } from "@/lib/format";

const path = "/admin/produk";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<AdminSearchParams> }) {
  await requireAdminPage(path);
  const parsed = productQuery.safeParse(await searchParams);
  const query = parsed.success ? parsed.data : productQuery.parse({});
  const { q, includeDeleted, page, limit } = query;
  const { data, total } = await listAdminProducts(query);
  return <div className="space-y-3.5">
    <PageHeading title="Manajemen Produk" subtitle="Kelola produk, harga, dan stok toko." end={<Link className={`${adminLink} shrink-0`} href={`${path}/baru`}><Plus className="size-4" /> Tambah</Link>} />
    <AdminSearch path={path} q={q} placeholder="Cari nama produk…">
      <label className="flex min-h-8 cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
        <input key={String(includeDeleted)} type="checkbox" name="includeDeleted" value="true" defaultChecked={includeDeleted} className="size-4 accent-sky-700" /> Tampilkan Produk Terhapus
      </label>
    </AdminSearch>
    {!parsed.success && <p role="alert" className="text-xs text-amber-800">Filter tidak valid; menampilkan daftar awal.</p>}
    {data.length ? <ul className="space-y-2.5">{data.map((product) => <li key={product.id} className={`${adminCard} flex gap-3 p-3`}>
      <div className="size-16 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"><ProductImage src={product.imageUrl} alt="" className="h-full w-full p-0" /></div>
      <div className="min-w-0 flex-1">
        <h2 className="font-heading text-sm font-semibold break-words">{product.nama}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-price font-bold break-words text-orange-700">{formatRupiah(product.harga)}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", product.stok > 0 ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700")}>{product.stok ? `Stok: ${product.stok}` : "0 (Habis)"}</span>
          {product.deletedAt && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">Terhapus</span>}
        </div>
        {!product.deletedAt && <div className="mt-2 flex flex-wrap items-center gap-2">
          <Link href={`${path}/${encodeURIComponent(product.id)}/edit`} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold hover:bg-slate-200">Ubah</Link>
          <DeleteProductDialog id={product.id} name={product.nama} />
        </div>}
      </div>
    </li>)}</ul> : <EmptyAdminList>{q ? "Produk tidak ditemukan." : "Belum ada produk pada halaman ini."}</EmptyAdminList>}
    <AdminPagination path={path} page={page} limit={limit} total={total} filters={{ q, includeDeleted: includeDeleted ? "true" : undefined }} />
  </div>;
}
