import { http } from "@/lib/httpClient";

// interfaces
import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import {
  BuyerOrder,
  BuyerOrdersResponse,
} from "@/app/interfaces/buyer.interfaces";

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

  cancelOrder: async (
    orderId: string,
    cancelReason: string,
  ): Promise<ApiRes<null>> => {
    return await http.patch(`/buyer/orders/${orderId}/cancel`, {
      cancelReason,
    });
  },

  confirmReceived: async (orderId: string): Promise<ApiRes<null>> => {
    return await http.patch(`/buyer/orders/${orderId}/received`);
  },

  getOrderDetails: async (orderId: string): Promise<ApiRes<BuyerOrder>> => {
    return await http.get(`/buyer/orders/${orderId}`);
  },
};
