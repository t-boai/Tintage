"use client";

// Redux
import { useAppSelector } from "@/app/redux/hook";

// Components
import HeaderHeartListHover from "@/app/components/header/HeaderHeartListHover";
import HeaderCartHover from "@/app/components/header/HeaderCartHover";

export default function HeaderIcons() {
  const { likedItem } = useAppSelector((state) => state.heartList);
  const { totalItems: cartCount } = useAppSelector((state) => state.cart);

  const heartlistCount = Object.keys(likedItem).length;

  return (
    <div className="flex items-center gap-1 sm:gap-2.5 lg:gap-4">
      <HeaderHeartListHover count={heartlistCount} />

      <HeaderCartHover count={cartCount} />
    </div>
  );
}
