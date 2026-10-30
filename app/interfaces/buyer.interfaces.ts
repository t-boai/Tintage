import { BaseSubOrder } from "@/app/interfaces/order.interfaces";

export interface BuyerOrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  image: string;
}

export interface BuyerOrder extends BaseSubOrder {
  seller: {
    id: string;
    fullName: string;
    avatar?: string;
    phone?: string;
  };
  financials: {
    shopSubTotal: number;
  };
  shippingMethod?: string;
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
