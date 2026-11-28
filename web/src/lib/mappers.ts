import type { CartItem, Order, OrderItem, Prisma, Product, User } from "@prisma/client";
import { ORDER_STATUS_FLOW } from "@/types/api";
import type {
  AdminOrderDetailDTO,
  AdminOrderSummaryDTO,
  AdminProductDTO,
  CartItemDTO,
  OrderDTO,
  OrderItemDTO,
  OrderSummaryDTO,
  ProductDTO,
  UserDTO,
} from "@/types/api";

const orderCustomer = { select: { id: true, nama: true, email: true } } as const;

export const adminOrderSummaryInclude = {
  user: orderCustomer,
  _count: { select: { items: true } },
} satisfies Prisma.OrderInclude;

export const adminOrderDetailInclude = {
  user: orderCustomer,
  items: true,
} satisfies Prisma.OrderInclude;

export function toAdminOrderSummaryDTO(
  order: Prisma.OrderGetPayload<{ include: typeof adminOrderSummaryInclude }>
): AdminOrderSummaryDTO {
  return {
    ...toOrderSummaryDTO(order),
    customer: order.user,
    nextAllowedStatus: ORDER_STATUS_FLOW[order.status],
  };
}

export function toAdminOrderDetailDTO(
  order: Prisma.OrderGetPayload<{ include: typeof adminOrderDetailInclude }>
): AdminOrderDetailDTO {
  return {
    ...toOrderDTO(order),
    customer: order.user,
    nextAllowedStatus: ORDER_STATUS_FLOW[order.status],
  };
}

export function toUserDTO(
  user: Pick<User, "id" | "nama" | "email" | "role" | "createdAt">
): UserDTO {
  return {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}

export function toProductDTO(product: Product): ProductDTO {
  return {
    id: product.id,
    nama: product.nama,
    deskripsi: product.deskripsi,
    harga: product.harga,
    stok: product.stok,
    imageUrl: product.imageUrl,
    tersedia: product.stok > 0 && product.deletedAt === null,
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  };
}

export function toAdminProductDTO(product: Product): AdminProductDTO {
  return { ...toProductDTO(product), deletedAt: product.deletedAt?.toISOString() ?? null };
}

export function toCartItemDTO(
  item: CartItem & { product: Product }
): CartItemDTO {
  return {
    id: item.id,
    productId: item.productId,
    qty: item.qty,
    subtotal: item.qty * item.product.harga,
    product: {
      id: item.product.id,
      nama: item.product.nama,
      harga: item.product.harga,
      stok: item.product.stok,
      imageUrl: item.product.imageUrl,
      tersedia: item.product.stok > 0 && item.product.deletedAt === null,
    },
    createdAt: item.createdAt.toISOString(),
  };
}

function toOrderItemDTO(item: OrderItem): OrderItemDTO {
  return {
    id: item.id,
    productId: item.productId,
    namaProduk: item.namaProduk,
    hargaSatuan: item.hargaSatuan,
    qty: item.qty,
    subtotal: item.hargaSatuan * item.qty,
  };
}

export function toOrderDTO(
  order: Order & { items: OrderItem[] }
): OrderDTO {
  return {
    id: order.id,
    userId: order.userId,
    alamat: {
      namaPenerima: order.namaPenerima,
      alamatLengkap: order.alamatLengkap,
      telepon: order.telepon,
    },
    total: order.total,
    status: order.status,
    items: order.items.map(toOrderItemDTO),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export function toOrderSummaryDTO(
  order: Order & { _count: { items: number } }
): OrderSummaryDTO {
  return {
    id: order.id,
    userId: order.userId,
    total: order.total,
    status: order.status,
    itemCount: order._count.items,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}
