/**
 * API Contract Types — Aplikasi Web E-Commerce Frozen Food & Snack (Kelompok 3)
 *
 * Sumber kebenaran tipe data bersama untuk Frontend (React/Next.js) dan
 * Backend (Next.js App Router Route Handlers + Prisma + MySQL).
 *
 * Diselaraskan dengan:
 * - SRS v1.0 (AUTH, CAT, CART, CHK, ORD, DSH, PRD, TRX, CUS)
 * - Class Diagram & Object Diagram (User, Product, CartItem, Order, OrderItem, ShippingAddress)
 * - Sequence Diagram SD-01 s.d. SD-29
 */

// ============================================================================
// 1. ENUMERASI & KONSTANTA DOMAIN
// ============================================================================

export type Role = "CUSTOMER" | "ADMIN";

export type OrderStatus = "PENDING" | "DIPROSES" | "DIKIRIM" | "SELESAI";

/**
 * Transisi status pesanan satu arah (BR-3, TRX-3, TRX-4).
 * Nilai null menandakan status terminal (tidak bisa diubah lagi).
 */
export const ORDER_STATUS_FLOW: Record<OrderStatus, OrderStatus | null> = {
  PENDING: "DIPROSES",
  DIPROSES: "DIKIRIM",
  DIKIRIM: "SELESAI",
  SELESAI: null,
};

export type DeleteType = "SOFT_DELETE" | "HARD_DELETE";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "EMPTY_CART"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "INSUFFICIENT_STOCK"
  | "FILE_TOO_LARGE"
  | "INVALID_FILE_TYPE"
  | "INVALID_STATUS_TRANSITION"
  | "INTERNAL_ERROR";

// ============================================================================
// 2. ENVELOPE RESPONSE & PAGINASI
// ============================================================================

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorDetail {
  code: ErrorCode;
  message: string;
  details?: Record<string, string[] | unknown>;
}

export interface ApiError {
  success: false;
  error: ApiErrorDetail;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ============================================================================
// 3. ENTITY DTO (DATA TRANSFER OBJECTS)
// ============================================================================

/**
 * Representasi User publik/terautentikasi.
 * passwordHash TIDAK PERNAH dikirim ke klien (CUS-3).
 */
export interface UserDTO {
  id: string;
  nama: string;
  email: string;
  role: Role;
  createdAt: string; // ISO-8601
}

/**
 * Produk untuk katalog pelanggan (hanya produk aktif dengan deletedAt === null).
 */
export interface ProductDTO {
  id: string;
  nama: string;
  deskripsi: string;
  harga: number; // Integer IDR
  stok: number;
  imageUrl: string;
  tersedia: boolean; // Turunan: stok > 0 && deletedAt === null
  createdAt: string;
  updatedAt: string;
}

/**
 * Produk untuk manajemen Admin (menyertakan deletedAt untuk visibilitas soft-delete).
 */
export interface AdminProductDTO extends ProductDTO {
  deletedAt: string | null;
}

export interface CartProductSummaryDTO {
  id: string;
  nama: string;
  harga: number;
  stok: number;
  imageUrl: string;
  tersedia: boolean;
}

export interface CartItemDTO {
  id: string;
  productId: string;
  qty: number;
  subtotal: number; // qty * product.harga
  product: CartProductSummaryDTO;
  createdAt: string;
}

export interface CartSummaryDTO {
  items: CartItemDTO[];
  totalItems: number; // Jumlah baris item unik di keranjang
  totalQty: number; // Total kuantitas seluruh unit
  totalHarga: number; // Total IDR
}

export interface ShippingAddressDTO {
  namaPenerima: string;
  alamatLengkap: string;
  telepon: string;
}

/**
 * Item pesanan dengan snapshot namaProduk dan hargaSatuan saat checkout (BR-5, CHK-3).
 */
export interface OrderItemDTO {
  id: string;
  productId: string;
  namaProduk: string;
  hargaSatuan: number; // Integer IDR saat checkout
  qty: number;
  subtotal: number; // hargaSatuan * qty
}

export interface OrderDTO {
  id: string;
  userId: string;
  alamat: ShippingAddressDTO;
  total: number; // Integer IDR tersimpan saat checkout (CHK-5)
  status: OrderStatus;
  items: OrderItemDTO[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderSummaryDTO {
  id: string;
  userId: string;
  total: number;
  status: OrderStatus;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrderCustomerDTO {
  id: string;
  nama: string;
  email: string;
}

export interface AdminOrderSummaryDTO {
  id: string;
  userId: string;
  customer: AdminOrderCustomerDTO;
  total: number;
  status: OrderStatus;
  nextAllowedStatus: OrderStatus | null;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOrderDetailDTO extends OrderDTO {
  customer: AdminOrderCustomerDTO;
  nextAllowedStatus: OrderStatus | null;
}

export interface AdminCustomerDTO {
  id: string;
  nama: string;
  email: string;
  role: "CUSTOMER";
  jumlahPesanan: number;
  createdAt: string;
}

export interface DashboardStatusBreakdownDTO {
  PENDING: number;
  DIPROSES: number;
  DIKIRIM: number;
  SELESAI: number;
}

export interface DashboardSummaryDTO {
  totalPendapatan: number; // Sum total pesanan berstatus SELESAI (TBD-4)
  totalNilaiSemuaPesanan: number; // Sum total seluruh pesanan
  totalPesanan: number;
  totalPelanggan: number;
  pesananPerStatus: DashboardStatusBreakdownDTO;
  pesananTerbaru: AdminOrderSummaryDTO[];
}

// ============================================================================
// 4. REQUEST & RESPONSE PAYLOAD PER ENDPOINT
// ============================================================================

// --- 4.1 Autentikasi (SD-01 s.d. SD-03) ---

export interface RegisterRequest {
  nama: string;
  email: string;
  password: string; // Min 8 karakter (AUTH-2)
}

export interface RegisterResponseData {
  user: UserDTO;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponseData {
  user: UserDTO;
  redirectTo: "/" | "/admin";
}

export interface MeResponseData {
  user: UserDTO;
}

// --- 4.2 Katalog Produk Publik (SD-04 s.d. SD-06) ---

export interface ListProductsQuery {
  q?: string;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export type ListProductsResponseData = ProductDTO[];

export type GetProductResponseData = ProductDTO;

// --- 4.3 Keranjang Belanja (SD-07 s.d. SD-10) ---

export type GetCartResponseData = CartSummaryDTO;

export interface AddCartItemRequest {
  productId: string;
  qty?: number; // Default 1, integer >= 1
}

export interface AddCartItemResponseData {
  item: CartItemDTO;
  cart: {
    totalItems: number;
    totalQty: number;
    totalHarga: number;
  };
}

export interface UpdateCartItemRequest {
  qty: number; // Integer >= 0; 0 berarti hapus otomatis (TBD-3)
}

export interface UpdateCartItemResponseData {
  deleted: boolean;
  item: CartItemDTO | null;
  cart: {
    totalItems: number;
    totalQty: number;
    totalHarga: number;
  };
}

export interface DeleteCartItemResponseData {
  deletedItemId: string;
  cart: {
    totalItems: number;
    totalQty: number;
    totalHarga: number;
  };
}

// --- 4.4 Checkout & Riwayat Pesanan (SD-11 s.d. SD-15) ---

export interface CheckoutRequest {
  alamat: ShippingAddressDTO;
}

export type CheckoutResponseData = OrderDTO;

export interface ListMyOrdersQuery {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}

export type ListMyOrdersResponseData = OrderSummaryDTO[];

export type GetMyOrderDetailResponseData = OrderDTO;

// --- 4.5 Dashboard Admin (SD-16 s.d. SD-20) ---

export interface AdminDashboardQuery {
  recentLimit?: number; // Default 5, max 10
}

export type AdminDashboardResponseData = DashboardSummaryDTO;

// --- 4.6 Manajemen Produk Admin (SD-21 s.d. SD-24) ---

export interface ListAdminProductsQuery {
  q?: string;
  includeDeleted?: boolean; // Default false
  page?: number;
  limit?: number;
}

export type ListAdminProductsResponseData = AdminProductDTO[];

/**
 * Untuk POST /api/admin/products dikirim sebagai multipart/form-data.
 * Field `image` berupa File (JPG/PNG/WebP, max 2 MB).
 */
export interface CreateAdminProductPayload {
  nama: string;
  deskripsi: string;
  harga: number;
  stok: number;
  image: File;
}

/**
 * Untuk PATCH /api/admin/products/:id dapat dikirim sebagai multipart/form-data
 * (jika mengganti gambar) atau application/json (jika hanya mengubah metadata).
 */
export interface UpdateAdminProductPayload {
  nama?: string;
  deskripsi?: string;
  harga?: number;
  stok?: number;
  image?: File;
}

export interface DeleteAdminProductResponseData {
  id: string;
  deleteType: DeleteType;
  deletedAt: string | null;
}

// --- 4.7 Manajemen Transaksi Admin (SD-25 s.d. SD-27) ---

export interface ListAdminOrdersQuery {
  status?: OrderStatus;
  q?: string; // Cari berdasarkan ID pesanan atau nama/email pelanggan
  page?: number;
  limit?: number;
}

export type ListAdminOrdersResponseData = AdminOrderSummaryDTO[];

export type GetAdminOrderDetailResponseData = AdminOrderDetailDTO;

export interface UpdateOrderStatusRequest {
  status: OrderStatus;
}

export type UpdateOrderStatusResponseData = AdminOrderDetailDTO;

// --- 4.8 Manajemen Pelanggan Admin (SD-28 s.d. SD-29) ---

export interface ListAdminCustomersQuery {
  q?: string;
  page?: number;
  limit?: number;
}

export type ListAdminCustomersResponseData = AdminCustomerDTO[];
