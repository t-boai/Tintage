import { Sheet, ShoppingBag, Store, UserCog } from "lucide-react";

export const USER_MENU_ITEMS = [
  { id: "settings", label: "Tài khoản của tôi", icon: UserCog },
  { id: "seller-orders", label: "Quản lí đơn hàng", icon: Sheet },
  { id: "selling", label: "Cửa hàng (Đang bán)", icon: Store },
  { id: "buyer-orders", label: "Đơn mua của tôi", icon: ShoppingBag },
];
