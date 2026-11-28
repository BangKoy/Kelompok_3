import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/customer/ProductDetailClient";
import { toProductDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findFirst({
    where: {
      id,
      deletedAt: null,
    },
  });

  if (!product) {
    notFound();
  }

  return <ProductDetailClient product={toProductDTO(product)} />;
}
