import { BaseSubOrder } from "@/app/interfaces/order.interfaces";

export interface SellerProduct {
  _id: string;
  name: string;
  price: number;
  originalPrice: number;
  stock: number;
  salesCount: number;
  isActive: boolean;
  slug: string;
  images: string[] | { url: string; publicId: string }[];
  category: string;
  createdAt: string;
}

export interface SellerCounters {
  all: number;
  active: number;
  out_of_stock: number;
  hidden: number;
}

export interface SellerProductsResponse {
  items: SellerProduct[];
  counters: SellerCounters;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GetProductsQuery {
  tab: string;
  page: number;
  limit: number;
  search?: string;
}

export interface UpdateProductPayload {
  name?: string;
  price?: number;
  originalPrice?: number;
  stock?: number;
  isActive?: boolean;
  images?: { url: string; publicId: string }[];
}

export interface CreateProductPayload {
  name: string;
  brand: string;
  category?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  condition: number;
  gender: string;
  size?: string;
  colors: string[];
  material?: string;
  description?: string;
  isActive: boolean;
  images: { url: string; publicId: string }[];
}

export interface CreateProductResponse {
  _id: string;
  slug: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  image: string;
}

export interface SellerOrder extends BaseSubOrder {
  buyerId: string;
  financials: {
    shopSubTotal: number;
    shippingFee: number;
    platformFee: number;
    netAmount: number;
    settlementStatus: string;
  };
}

export interface OrderCounters {
  all: number;
  pending: number;
  preparing: number;
  shipping: number;
  delivered: number;
  completed: number;
  cancelled: number;
  returned: number;
}

export interface SellerOrdersResponse {
  items: SellerOrder[];
  counters: OrderCounters;
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
