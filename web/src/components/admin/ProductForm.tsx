"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus } from "lucide-react";
import { ProductImage } from "@/components/customer/ProductImage";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { apiFetch } from "@/lib/api-client";
import { cn, formatRupiah } from "@/lib/format";
import type { AdminProductDTO } from "@/types/api";
import { notifyAdmin } from "./AdminToast";
import { adminCard, adminPrimary, fieldIssue } from "./styles";

const integer = (value: string) => /^\d+$/.test(value) && Number(value) <= 2147483647;
const acceptedMime = ["image/jpeg", "image/png", "image/webp"];
const maxBytes = 2 * 1024 * 1024;

function FieldIssue({ name, details }: { name: string; details: Record<string, unknown> }) {
  const message = fieldIssue(details, name);
  return message ? <p id={`${name}-error`} className="text-xs text-red-700">{message}</p> : null;
}

export function ProductForm({ product }: { product?: AdminProductDTO }) {
  const router = useRouter();
  const [price, setPrice] = useState(product ? String(product.harga) : "");
  const [stock, setStock] = useState(product ? String(product.stok) : "");
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState("");
  const [imageError, setImageError] = useState("");
  const [details, setDetails] = useState<Record<string, unknown>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function chooseImage(event: ChangeEvent<HTMLInputElement>) {
    const image = event.currentTarget.files?.[0];
    if (!image) return;
    const issue = !acceptedMime.includes(image.type) ? "Format gambar harus JPG, PNG, atau WebP."
      : image.size > maxBytes ? "Ukuran gambar maksimal 2 MB." : "";
    setImageError(issue);
    setDetails((previous) => ({ ...previous, image: undefined }));
    setFile(issue ? undefined : image);
    setPreview(issue ? "" : URL.createObjectURL(image));
    if (issue) event.currentTarget.value = "";
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const nama = String(values.get("nama") ?? "").trim();
    const deskripsi = String(values.get("deskripsi") ?? "");
    const invalid: Record<string, string> = {};
    if (!nama) invalid.nama = "Nama produk wajib diisi.";
    if (!integer(price)) invalid.harga = "Harga wajib bilangan bulat ≥ 0 dan maksimal 2.147.483.647.";
    if (!integer(stock)) invalid.stok = "Stok wajib bilangan bulat ≥ 0 dan maksimal 2.147.483.647.";
    if (!product && !file) invalid.image = "Gambar produk wajib diunggah.";
    setDetails(invalid);
    setError("");
    if (Object.keys(invalid).length || imageError) return;

    let body: FormData | string;
    if (file) {
      values.set("nama", nama);
      values.set("image", file);
      body = values;
    } else {
      body = JSON.stringify({ nama, deskripsi, harga: Number(price), stok: Number(stock) });
    }
    setBusy(true);
    const result = await apiFetch<AdminProductDTO>(product ? `/api/admin/products/${encodeURIComponent(product.id)}` : "/api/admin/products", {
      method: product ? "PATCH" : "POST", body,
    });
    if (!result.success) {
      setDetails(result.error.details ?? {});
      setError(result.error.message);
      setBusy(false);
      return;
    }
    notifyAdmin(product ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");
    router.replace("/admin/produk");
    router.refresh();
  }

  const imageMessage = imageError || fieldIssue(details, "image");
  const imageUrl = preview || product?.imageUrl;
  function fieldAttrs(name: string, issue = fieldIssue(details, name)) {
    return { name, id: name, state: issue ? "error" as const : "default" as const, "aria-invalid": !!issue, "aria-describedby": issue ? `${name}-error` : undefined };
  }
  const numericIssue = "Harus bilangan bulat ≥ 0 dan maksimal 2.147.483.647.";

  return <form onSubmit={submit} noValidate className={`${adminCard} p-4`}>
    <fieldset disabled={busy} className="min-w-0 space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="image" className="block text-sm font-semibold">Foto Produk {!product && "*"}</label>
        <label className={cn("block cursor-pointer rounded-xl border border-dashed p-3 text-center focus-within:ring-2 focus-within:ring-sky-600", imageMessage ? "border-red-600 bg-red-50" : "border-slate-300 bg-slate-50")}>
          <input id="image" name="image" type="file" accept=".jpg,.jpeg,.png,.webp" required={!product} className="sr-only" aria-invalid={!!imageMessage} aria-describedby={imageMessage ? "image-error" : "image-help"} onChange={chooseImage} />
          {imageUrl ? <div className="mx-auto mb-2 h-32 max-w-52 overflow-hidden rounded-lg"><ProductImage src={imageUrl} alt="Pratinjau foto produk" /></div> : <ImagePlus className="mx-auto mb-2 size-7 text-frost-cyan" />}
          <span className="block text-xs font-semibold">Klik untuk Unggah / Ganti Gambar</span>
          <span id="image-help" className="mt-1 block text-[11px] text-slate-600">JPG, PNG, atau WebP · Maks. 2 MB</span>
        </label>
        {imageMessage && <p id="image-error" className="text-xs text-red-700">{imageMessage}</p>}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="nama" className="text-sm font-semibold">Nama Produk *</label>
        <Input {...fieldAttrs("nama")} required maxLength={191} defaultValue={product?.nama} placeholder="Contoh: Dimsum Ayam" />
        <FieldIssue name="nama" details={details} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {([["harga", "Harga IDR", price, setPrice], ["stok", "Stok", stock, setStock]] as const).map(([field, label, rawValue, update]) => {
          const issue = rawValue && !integer(rawValue) ? numericIssue : fieldIssue(details, field);
          return <div key={field} className="min-w-0 space-y-1.5">
            <label htmlFor={field} className="text-sm font-semibold">{label} (≥ 0) *</label>
            <Input {...fieldAttrs(field, issue)} required inputMode="numeric" value={rawValue} onChange={(event) => update(event.target.value)} />
            {issue ? <p id={`${field}-error`} className="text-xs text-red-700">{issue}</p> : field === "harga" && integer(price) && <p className="font-price text-xs break-words text-emerald-700">= {formatRupiah(Number(price))}</p>}
          </div>;
        })}
      </div>
      <div className="space-y-1.5">
        <label htmlFor="deskripsi" className="text-sm font-semibold">Deskripsi Produk</label>
        <Textarea {...fieldAttrs("deskripsi")} rows={3} defaultValue={product?.deskripsi ?? ""} />
        <FieldIssue name="deskripsi" details={details} />
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs font-medium text-red-800">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Link href="/admin/produk" className="grid min-h-11 place-items-center rounded-xl bg-slate-100 px-2 text-sm font-medium hover:bg-slate-200">Batal</Link>
        <Button type="submit" size="lg" isLoading={busy} className={`h-auto min-h-11 px-2 py-2 ${adminPrimary}`}>Simpan Produk</Button>
      </div>
    </fieldset>
  </form>;
}
