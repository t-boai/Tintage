import {
  PackageCheck,
  Sheet,
  ShoppingBag,
  Star,
  Store,
  UserCog,
} from "lucide-react";

export const USER_MENU_ITEMS = [
  { id: "settings", label: "Tài khoản của tôi", icon: UserCog },
  { id: "seller-orders", label: "Quản lí đơn hàng", icon: Sheet },
  { id: "selling", label: "Cửa hàng (Đang bán)", icon: Store },
  { id: "sold", label: "Sản phẩm đã bán", icon: PackageCheck },
  { id: "buyer-orders", label: "Đơn mua của tôi", icon: ShoppingBag },
  { id: "reviews", label: "Đánh giá của tôi", icon: Star },
];
