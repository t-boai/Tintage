"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";

// Shad
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { toast } from "@/components/ui/toast";

// icons
import { LogOut, Settings, ShoppingBag, Store, User } from "lucide-react";

// Redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import {
  logout,
  openAuthModal,
  openShopLocationModal,
} from "@/app/redux/slices/authSlice";
import { clearHeartList } from "@/app/redux/slices/heartListSlice";
import { clearCart } from "@/app/redux/slices/cartSlice";

// services
import { authService } from "@/app/services/authService";
import { useRouter } from "next/navigation";

function UserAvatar({
  avatar,
  fullName,
}: {
  avatar?: string;
  fullName?: string;
}) {
  const [imageError, setImageError] = React.useState(false);

  if (avatar && !imageError) {
    return (
      <Image
        src={avatar}
        alt={fullName || "Avatar"}
        fill
        unoptimized
        referrerPolicy="no-referrer"
        className="object-cover"
        onError={() => setImageError(true)}
      />
    );
  }

  return (
    <span className="flex h-full w-full items-center justify-center text-xs font-semibold text-neutral-600 uppercase select-none">
      {fullName ? fullName.charAt(0) : "U"}
    </span>
  );
}

export default function HeaderLogin() {
  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth,
  );

  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleTabChange = (tab: "login" | "register") => {
    dispatch(openAuthModal(tab));
  };

  const handleLogout = async () => {
    dispatch(logout());
    dispatch(clearHeartList());
    dispatch(clearCart());
    toast.add({
      type: "success",
      description: "Đăng xuất thành công <3",
    });

    try {
      await authService.logout();
    } catch (error) {
      console.log("Lỗi khi gọi API Logout: ", error);
    }
  };

  const handleSellClick = () => {
    if (!user?.shopLocation?.province && !user?.isVerifiedSeller) {
      dispatch(openShopLocationModal("/user/products/create"));
      return;
    }
    router.push("/user/products/create");
  };

  return (
    <div>
      {isLoading ? (
        <div className="h-9 w-24 animate-pulse rounded-xl bg-neutral-200" />
      ) : isAuthenticated && user ? (
        /* Đã Login */
        <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
          <Button
            type="button"
            onClick={handleSellClick}
            className="transitionCus hidden h-9 cursor-pointer border bg-(--primaryCus) px-3 text-lg text-white hover:border-(--primaryCus) hover:text-(--primaryCus) sm:inline-flex lg:px-4 xl:text-[12px]"
            variant="outline"
          >
            Đăng bán
          </Button>

          <DropdownMenu modal={false}>
            <DropdownMenuTrigger className="outline-none">
              <div className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-neutral-100 xl:px-2 xl:py-1">
                <span
                  className="hidden max-w-28 truncate text-sm font-medium xl:block 2xl:max-w-36"
                  title={user.fullName}
                >
                  {user.fullName}
                </span>
                <div className="relative h-8 w-8 overflow-hidden rounded-full border border-gray-200 bg-neutral-100 sm:h-9 sm:w-9">
                  <UserAvatar
                    key={user.avatar || user.id}
                    avatar={user.avatar}
                    fullName={user.fullName}
                  />
                </div>
              </div>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="mt-2 w-56"
              sideOffset={5}
            >
              <div className="px-2 py-1.5 text-sm font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm leading-none font-medium">
                    {user.fullName || "full name"}
                  </p>
                  <p className="text-muted-foreground text-xs leading-none">
                    {user.email || "user@example.com"}
                  </p>
                </div>
              </div>
              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <Link href="/user?tab=settings">
                  <DropdownMenuItem className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    <span>Hồ sơ cá nhân</span>
                  </DropdownMenuItem>
                </Link>

                <Link href="/user?tab=buyer-orders">
                  <DropdownMenuItem className="cursor-pointer">
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    <span>Đơn mua của tôi</span>
                  </DropdownMenuItem>
                </Link>

                <Link href="/user?tab=selling">
                  <DropdownMenuItem className="cursor-pointer">
                    <Store className="mr-2 h-4 w-4" />
                    <span>Quản lý Shop</span>
                  </DropdownMenuItem>
                </Link>

                <Link href="/user?tab=seller-orders">
                  <DropdownMenuItem className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Quản lí đơn hàng</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="cursor-pointer text-red-600 focus:bg-red-50 focus:text-red-600"
                onClick={handleLogout}
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Đăng xuất</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ) : (
        /* Chưa Login */
        <HoverCard openDelay={10} closeDelay={100}>
          <HoverCardTrigger asChild>
            <Button
              className="transitionCus h-8 cursor-pointer border bg-(--primaryCus) px-2.5 text-xs text-white hover:border-(--primaryCus) hover:text-(--primaryCus) sm:h-9 sm:px-4 sm:text-sm md:py-5 md:text-lg xl:text-sm"
              variant="outline"
              onClick={() => handleTabChange("login")}
            >
              Đăng nhập
            </Button>
          </HoverCardTrigger>
          <HoverCardContent className="mt-2 flex w-64 flex-col gap-0.5">
            <div className="text-sm">
              Đăng nhập hoặc tạo tài khoản miễn phí.
            </div>
          </HoverCardContent>
        </HoverCard>
      )}
    </div>
  );
}
