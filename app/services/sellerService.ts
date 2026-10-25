import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import { http } from "@/lib/httpClient";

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

export interface SellerOrder {
  _id: string;
  orderCode: string;
  buyerId: string;
  items: OrderItemSnapshot[];
  shippingDetails?: {
    trackingCode: string;
    provider: string;
    estimatedDelivery?: string;
  };
  statusHistory?: {
    status: string;
    actionBy: string;
    reason: string;
    createdAt: string;
  }[];
  financials: {
    shopSubTotal: number;
    shippingFee: number;
    platformFee: number;
    netAmount: number;
    settlementStatus: string;
  };
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    province: string;
    district: string;
    ward: string;
  };
  status:
    | "PENDING"
    | "PREPARING"
    | "SHIPPING"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED"
    | "RETURNED";
  createdAt: string;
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

export const sellerService = {
  getProducts: async ({
    tab,
    page,
    limit,
    search,
  }: GetProductsQuery): Promise<ApiRes<SellerProductsResponse>> => {
    const queryParams = new URLSearchParams({
      tab,
      page: String(page),
      limit: String(limit),
    });

    if (search) queryParams.append("search", search);

    return await http.get<ApiRes<SellerProductsResponse>>(
      `/seller/products?${queryParams.toString()}`,
    );
  },

  updateProduct: async (
    id: string,
    data: UpdateProductPayload,
  ): Promise<ApiRes<null>> => {
    return await http.patch<ApiRes<null>>(`/seller/products/${id}`, data);
  },

  getProductUploadSignature: async (): Promise<
    ApiRes<{
      signature: string;
      timestamp: number;
      folder: string;
      apiKey: string;
      cloudName: string;
      tags: string;
      maxFileSize: string;
    }>
  > => {
    return await http.get("/seller/products/upload-signature");
  },

  createProduct: async (
    payload: CreateProductPayload,
  ): Promise<ApiRes<CreateProductResponse>> => {
    return await http.post("/seller/create-seller-product", payload);
  },

  deleteProduct: async (id: string): Promise<ApiRes<null>> => {
    return await http.delete<ApiRes<null>>(`/seller/products/${id}`);
  },

  getSellerOrders: async (params: {
    tab: string;
    page: number;
    limit: number;
    search?: string;
  }): Promise<ApiRes<SellerOrdersResponse>> => {
    const query = new URLSearchParams({
      tab: params.tab,
      page: String(params.page),
      limit: String(params.limit),
    });
    if (params.search) query.append("search", params.search);

    return await http.get<ApiRes<SellerOrdersResponse>>(
      `/seller/orders?${query.toString()}`,
    );
  },

  confirmOrder: async (
    orderId: string,
  ): Promise<
    ApiRes<{ trackingCode: string; status: string; estimatedDelivery: string }>
  > => {
    return await http.patch(`/seller/orders/${orderId}/confirm`);
  },

  cancelOrder: async (
    orderId: string,
    cancelReason: string,
  ): Promise<ApiRes<null>> => {
    return await http.patch(`/seller/orders/${orderId}/cancel`, {
      cancelReason,
    });
  },

  getOrderDetails: async (orderId: string): Promise<ApiRes<SellerOrder>> => {
    return await http.get<ApiRes<SellerOrder>>(`/seller/orders/${orderId}`);
  },
};
