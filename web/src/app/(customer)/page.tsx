import { CatalogClient } from "@/components/customer/CatalogClient";
import { toProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function StorefrontHomePage() {
  const limit = 20;
  const where = { deletedAt: null };

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    prisma.product.count({ where }),
  ]);

  return (
    <CatalogClient
      initialProducts={products.map(toProductDTO)}
      initialMeta={{
        page: 1,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }}
    />
  );
}
