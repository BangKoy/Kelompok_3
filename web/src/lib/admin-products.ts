import { z } from "zod";
import { invalidInput } from "@/lib/admin-api";
import { fail } from "@/lib/api-response";
import { parseJsonBody } from "@/lib/request";

const productFields = z.object({
  nama: z.string().trim().min(1, "Nama produk wajib diisi").max(191),
  deskripsi: z.string().refine((value) => Buffer.byteLength(value, "utf8") <= 65535, "Deskripsi produk terlalu panjang"),
  harga: z.number().int().min(0).max(2147483647),
  stok: z.number().int().min(0).max(2147483647),
}).strict();

const imageFile = z.instanceof(File, { error: "Unggah file gambar produk" });
const createProduct = productFields.extend({ deskripsi: productFields.shape.deskripsi.default(""), image: imageFile });
const updateProduct = productFields.extend({ image: imageFile }).partial();
const updateProductJson = productFields.partial();

async function parseMultipart(request: Request) {
  try {
    const form = await request.formData();
    return Object.fromEntries(Array.from(form, ([key, value]) => [
      key,
      (key === "harga" || key === "stok") && typeof value === "string" && /^\d+$/.test(value.trim())
        ? Number(value)
        : value,
    ]));
  } catch {
    return null;
  }
}

async function parseAdminProduct<S extends z.ZodType>(
  request: Request,
  schema: S,
  jsonSchema?: z.ZodType<z.output<S>>
): Promise<{ ok: true; data: z.output<S> } | { ok: false; response: Response }> {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  let input: unknown;
  if (contentType === "multipart/form-data") {
    input = await parseMultipart(request);
    if (!input) return { ok: false, response: fail(400, "VALIDATION_ERROR", "Format form produk tidak valid") };
  } else if (contentType === "application/json" && jsonSchema) {
    const body = await parseJsonBody(request);
    if (!body.ok) return body;
    input = body.data;
  } else {
    return { ok: false, response: fail(400, "VALIDATION_ERROR", "Format body produk tidak didukung") };
  }
  const parsed = (contentType === "application/json" && jsonSchema ? jsonSchema : schema).safeParse(input);
  return parsed.success ? { ok: true, data: parsed.data } : { ok: false, response: invalidInput(parsed.error) };
}

export const parseCreateProduct = (request: Request) => parseAdminProduct(request, createProduct);
export const parseUpdateProduct = (request: Request) => parseAdminProduct(request, updateProduct, updateProductJson);
