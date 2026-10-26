import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import { http } from "@/lib/httpClient";

export interface BuyerOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  image: string;
}

export interface BuyerOrder {
  _id: string;
  orderCode: string;
  items: BuyerOrderItem[];
  financials: {
    shopSubTotal: number;
  };
  status:
    | "PENDING"
    | "PREPARING"
    | "SHIPPING"
    | "DELIVERED"
    | "COMPLETED"
    | "CANCELLED"
    | "RETURNED";
  shippingMethod?: string;
  shippingDetails?: {
    trackingCode: string;
    provider: string;
    estimatedDelivery?: string;
  };
  createdAt: string;
  cancelReason?: string;
  seller: {
    id: string;
    fullName: string;
    avatar?: string;
  };
  paymentMethod?: string;
}

export interface BuyerOrdersResponse {
  records: BuyerOrder[];
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
  counters: {
    pending: number;
    preparing: number;
    shipping: number;
    delivered: number;
  };
}

export const buyerService = {
  getBuyerOrders: async (params: {
    tab: string;
    page: number;
    limit: number;
    search?: string;
  }): Promise<ApiRes<BuyerOrdersResponse>> => {
    const query = new URLSearchParams({
      tab: params.tab,
      page: String(params.page),
      limit: String(params.limit),
    });
    if (params.search) query.append("search", params.search);

    return await http.get<ApiRes<BuyerOrdersResponse>>(
      `/buyer/orders?${query.toString()}`,
    );
  },
};
