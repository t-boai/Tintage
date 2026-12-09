import { http } from "@/lib/httpClient";

// interfaces
import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import {
  CreateProductPayload,
  CreateProductResponse,
  GetProductsQuery,
  SellerOrder,
  SellerOrdersResponse,
  SellerProductsResponse,
  UpdateProductPayload,
} from "@/app/interfaces/seller.interfaces";
import { ShopLocationData } from "@/app/interfaces/user.interfaces";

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

  patchShopLocation: async (data: {
    province: string;
    district: string;
    ward: string;
    street: string;
    fullAddress?: string;
  }): Promise<ApiRes<ShopLocationData>> => {
    return await http.patch<ApiRes<ShopLocationData>>(
      "/seller/shop-location",
      data,
    );
  },
};

export * from "@/app/interfaces/seller.interfaces";
