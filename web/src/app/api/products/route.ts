import type { Prisma } from "@prisma/client";
import type { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { toProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parsePositiveIntParam } from "@/lib/request";
import type { ListProductsResponseData } from "@/types/api";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawQ = searchParams.get("q");
    const rawInStock = searchParams.get("inStock");
    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");

    const validationDetails: Record<string, string[]> = {};

    const pageResult = parsePositiveIntParam(rawPage, {
      defaultValue: 1,
      min: 1,
      field: "page",
    });
    if (!pageResult.ok) {
      validationDetails.page = [pageResult.message];
    }

    const limitResult = parsePositiveIntParam(rawLimit, {
      defaultValue: 20,
      min: 1,
      max: 50,
      field: "limit",
    });
    if (!limitResult.ok) {
      validationDetails.limit = [limitResult.message];
    }

    let inStockFilter: boolean | undefined;
    if (rawInStock !== null && rawInStock.trim() !== "") {
      if (rawInStock === "true") {
        inStockFilter = true;
      } else if (rawInStock === "false") {
        inStockFilter = false;
      } else {
        validationDetails.inStock = [
          "Parameter inStock harus bernilai true atau false",
        ];
      }
    }

    if (
      Object.keys(validationDetails).length > 0 ||
      !pageResult.ok ||
      !limitResult.ok
    ) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Parameter pencarian tidak valid",
        validationDetails
      );
    }

    const page = pageResult.value;
    const limit = limitResult.value;
    const q = rawQ?.trim();

    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      ...(q ? { nama: { contains: q } } : {}),
      ...(inStockFilter === true ? { stok: { gt: 0 } } : {}),
    };

    const [products, total] = await prisma.$transaction([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return ok<ListProductsResponseData>(
      products.map(toProductDTO),
      "Daftar produk berhasil diambil",
      {
        meta: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      }
    );
  } catch {
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}
