import { adminRoute, invalidInput, paginationMeta, productQuery } from "@/lib/admin-api";
import { listAdminProducts } from "@/lib/admin-data";
import { parseCreateProduct } from "@/lib/admin-products";
import { ok } from "@/lib/api-response";
import { toAdminProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { discardProductUpload, saveProductImage } from "@/lib/upload";

export const GET = adminRoute(async (request: Request) => {
  const query = productQuery.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!query.success) return invalidInput(query.error);
  const { data, total } = await listAdminProducts(query.data);
  return ok(data, "Daftar produk berhasil diambil", {
    meta: paginationMeta(query.data.page, query.data.limit, total),
  });
});

export const POST = adminRoute(async (request: Request) => {
  const parsed = await parseCreateProduct(request);
  if (!parsed.ok) return parsed.response;
  const { image, ...fields } = parsed.data;
  const imageUrl = await saveProductImage(image);

  const product = await prisma.product.create({ data: { ...fields, imageUrl } }).catch(async (error) => {
    await discardProductUpload(imageUrl).catch(console.error);
    throw error;
  });
  return ok(toAdminProductDTO(product), "Produk berhasil dibuat", { status: 201 });
});
