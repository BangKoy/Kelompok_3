import type { CartItem, Order, OrderItem, Product, User } from "@prisma/client";
import type {
  CartItemDTO,
  OrderDTO,
  OrderItemDTO,
  OrderSummaryDTO,
  ProductDTO,
  UserDTO,
} from "@/types/api";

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
