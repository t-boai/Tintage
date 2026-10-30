export interface PlaceOrderPayload {
  paymentMethod: string;
  notes?: Record<string, string>;
}

export interface PlaceOrderResponseData {
  orderCode: string;
  nextAction:
    | "REDIRECT_THANK_YOU"
    | "REDIRECT_PAYMENT_GATEWAY"
    | "REDIRECT_ORDER_HISTORY";
  paymentUrl?: string;
}

export interface PlaceOrderApiRes {
  data: PlaceOrderResponseData;
}

export interface SyncPaymentStatusRes {
  status: string;
}

export interface PendingOrderRes {
  orderCode: string | null;
}

export interface AxiosErrorType {
  response?: {
    status?: number;
    data?: {
      code?: string;
      message?: string;
      data?: {
        orderCode?: string;
        nextAction?: string;
      };
    };
  };
}

export type OrderStatus =
  | "PENDING"
  | "PREPARING"
  | "SHIPPING"
  | "DELIVERED"
  | "COMPLETED"
  | "CANCELLED"
  | "RETURNED";

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  image: string;
}

export interface OrderShippingAddress {
  fullName: string;
  phone: string;
  addressLine: string;
  ward: string;
  district: string;
  province: string;
}

export interface OrderShippingDetails {
  trackingCode: string;
  provider: string;
  estimatedDelivery?: string;
}

export interface OrderStatusHistory {
  status: OrderStatus;
  actionBy: string;
  reason?: string;
  createdAt: string;
}

export interface BaseSubOrder {
  _id: string;
  orderCode: string;
  items: OrderItemSnapshot[];
  status: OrderStatus;
  shippingDetails?: OrderShippingDetails;
  shippingAddress?: OrderShippingAddress;
  statusHistory?: OrderStatusHistory[];
  cancelReason?: string;
  note?: string;
  createdAt: string;
}
