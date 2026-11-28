import type { NextRequest } from "next/server";
import { z } from "zod";
import { fail, ok, zodErrorToDetails } from "@/lib/api-response";
import { requireRole } from "@/lib/auth";
import { toOrderDTO, toOrderSummaryDTO } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { parseJsonBody, parsePositiveIntParam } from "@/lib/request";
import type {
  CheckoutResponseData,
  ErrorCode,
  ListMyOrdersResponseData,
  OrderStatus,
} from "@/types/api";

const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "DIPROSES",
  "DIKIRIM",
  "SELESAI",
];

const checkoutSchema = z.object({
  alamat: z.object({
    namaPenerima: z
      .string({ error: "Nama penerima wajib diisi" })
      .trim()
      .min(1, "Nama penerima wajib diisi")
      .max(120, "Nama penerima maksimal 120 karakter"),
    alamatLengkap: z
      .string({ error: "Alamat lengkap wajib diisi" })
      .trim()
      .min(5, "Alamat lengkap minimal 5 karakter")
      .max(1000, "Alamat lengkap maksimal 1000 karakter"),
    telepon: z
      .string({ error: "Nomor telepon wajib diisi" })
      .trim()
      .min(8, "Nomor telepon minimal 8 karakter")
      .max(25, "Nomor telepon maksimal 25 karakter")
      .regex(/^[0-9+\-\s()]+$/, "Format nomor telepon tidak valid"),
  }),
});

class CheckoutError extends Error {
  status: number;
  code: ErrorCode;
  details?: Record<string, string[] | unknown>;

  constructor(
    status: number,
    code: ErrorCode,
    message: string,
    details?: Record<string, string[] | unknown>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function POST(request: Request) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const bodyResult = await parseJsonBody(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = checkoutSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Data alamat pengiriman tidak valid",
        zodErrorToDetails(parsed.error)
      );
    }

    const userId = guard.session.userId;
    const { alamat } = parsed.data;

    const createdOrder = await prisma.$transaction(async (tx) => {
      const cartItems = await tx.cartItem.findMany({
        where: { userId },
        include: { product: true },
        orderBy: { createdAt: "asc" },
      });

      if (cartItems.length === 0) {
        throw new CheckoutError(
          400,
          "EMPTY_CART",
          "Keranjang belanja Anda masih kosong"
        );
      }

      for (const item of cartItems) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            deletedAt: null,
            stok: { gte: item.qty },
          },
          data: {
            stok: { decrement: item.qty },
          },
        });

        if (updated.count !== 1) {
          const latestProduct = await tx.product.findFirst({
            where: { id: item.productId, deletedAt: null },
            select: { stok: true },
          });
          const availableStock = latestProduct?.stok ?? 0;

          throw new CheckoutError(
            409,
            "INSUFFICIENT_STOCK",
            `Stok "${item.product.nama}" tidak mencukupi (tersisa ${availableStock}, diminta ${item.qty})`,
            {
              productId: item.productId,
              productName: item.product.nama,
              requestedQty: item.qty,
              availableStock,
            }
          );
        }
      }

      const total = cartItems.reduce(
        (sum, item) => sum + item.product.harga * item.qty,
        0
      );

      const order = await tx.order.create({
        data: {
          userId,
          namaPenerima: alamat.namaPenerima,
          alamatLengkap: alamat.alamatLengkap,
          telepon: alamat.telepon,
          total,
          status: "PENDING",
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              namaProduk: item.product.nama,
              hargaSatuan: item.product.harga,
              qty: item.qty,
            })),
          },
        },
        include: { items: true },
      });

      await tx.cartItem.deleteMany({
        where: { userId },
      });

      return order;
    });

    return ok<CheckoutResponseData>(
      toOrderDTO(createdOrder),
      "Pesanan berhasil dibuat",
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof CheckoutError) {
      return fail(error.status, error.code, error.message, error.details);
    }
    return fail(500, "INTERNAL_ERROR", "Terjadi kesalahan pada server");
  }
}

export async function GET(request: NextRequest) {
  try {
    const guard = await requireRole("CUSTOMER");
    if (!guard.ok) return guard.response;

    const searchParams = request.nextUrl.searchParams;
    const rawStatus = searchParams.get("status");
    const rawPage = searchParams.get("page");
    const rawLimit = searchParams.get("limit");

    const validationDetails: Record<string, string[]> = {};

    let statusFilter: OrderStatus | undefined;
    if (rawStatus !== null && rawStatus.trim() !== "") {
      if (ORDER_STATUSES.includes(rawStatus as OrderStatus)) {
        statusFilter = rawStatus as OrderStatus;
      } else {
        validationDetails.status = [
          "Status pesanan harus PENDING, DIPROSES, DIKIRIM, atau SELESAI",
        ];
      }
    }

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

    if (
      Object.keys(validationDetails).length > 0 ||
      !pageResult.ok ||
      !limitResult.ok
    ) {
      return fail(
        400,
        "VALIDATION_ERROR",
        "Parameter filter pesanan tidak valid",
        validationDetails
      );
    }

    const page = pageResult.value;
    const limit = limitResult.value;

    const where = {
      userId: guard.session.userId,
      ...(statusFilter ? { status: statusFilter } : {}),
    };

    const [orders, total] = await prisma.$transaction([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: { select: { items: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return ok<ListMyOrdersResponseData>(
      orders.map(toOrderSummaryDTO),
      "Riwayat pesanan berhasil diambil",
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
