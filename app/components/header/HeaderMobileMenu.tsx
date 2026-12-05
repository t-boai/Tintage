"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import Logo from "@/public/logo-Tintage.png";
import { useRouter } from "next/navigation";

import {
  Menu,
  Plus,
  ShoppingBag,
  MessageCircle,
  User,
  Store,
  LogOut,
  ChevronRight,
  Layers,
} from "lucide-react";

// shad
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";

// interfaces & services
import { CategoriesItem } from "@/app/interfaces/home.interfaces";
import { authService } from "@/app/services/authService";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import {
  logout,
  openAuthModal,
  openShopLocationModal,
} from "@/app/redux/slices/authSlice";
import { clearHeartList } from "@/app/redux/slices/heartListSlice";
import { clearCart } from "@/app/redux/slices/cartSlice";

interface HeaderMobileMenuProps {
  categories: CategoriesItem[];
}

export default function HeaderMobileMenu({
  categories,
}: HeaderMobileMenuProps) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const unreadChat = useAppSelector((state) => state.chat.unreadTotal);
  const handleNavigate = (href: string, requireAuth = false) => {
    setOpen(false);
    if (requireAuth && !isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    router.push(href);
  };

  const handleSellClick = () => {
    setOpen(false);
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    if (!user?.shopLocation?.province && !user?.isVerifiedSeller) {
      dispatch(openShopLocationModal("/user/products/create"));
      return;
    }
    router.push("/user/products/create");
  };

  const handleLogout = async () => {
    setOpen(false);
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

  return (
    <div className="lg:hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Mở menu điều hướng"
        className="h-8 w-8 rounded-full text-neutral-700 hover:bg-neutral-100"
      >
        <Menu className="h-6! w-6!" />
      </Button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          className="flex w-[85vw] max-w-85 flex-col p-0"
        >
          <SheetHeader className="border-b border-neutral-100 px-5 py-4 text-left">
            <SheetTitle className="flex items-center">
              <Link href="/" onClick={() => setOpen(false)}>
                <Image
                  src={Logo}
                  alt="Tintage Logo"
                  className="h-8 w-auto object-contain"
                />
              </Link>
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {isAuthenticated && user ? (
              <div className="space-y-3 rounded-2xl border border-neutral-100 bg-neutral-50 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-white font-bold text-neutral-700 uppercase">
                    {user.avatar ? (
                      <Image
                        src={user.avatar}
                        alt={user.fullName}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      user.fullName?.charAt(0) || "U"
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-neutral-900">
                      {user.fullName}
                    </p>
                    <p className="truncate text-xs text-neutral-500">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={handleSellClick}
                  className="h-10 w-full rounded-xl bg-(--primaryCus) text-xs font-bold text-white hover:bg-(--primaryCus)/90"
                >
                  <Plus className="mr-1.5 h-4 w-4" /> Đăng bán sản phẩm
                </Button>
              </div>
            ) : (
              <div className="space-y-2.5 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                <p className="text-xs font-medium text-neutral-600">
                  Đăng nhập để mua sắm, nhắn tin và đăng bán đồ vintage của bạn.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      dispatch(openAuthModal("login"));
                    }}
                    className="h-9 bg-(--primaryCus) text-xs font-bold text-white hover:bg-(--primaryCus)/90"
                  >
                    Đăng nhập
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      dispatch(openAuthModal("register"));
                    }}
                    className="h-9 text-xs font-bold"
                  >
                    Đăng ký
                  </Button>
                </div>
              </div>
            )}

            {categories.length > 0 && (
              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 px-2 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                  <Layers className="h-3.5 w-3.5" /> Danh mục nổi bật
                </p>
                <div className="flex flex-col">
                  {categories.map((cat) => (
                    <Link
                      key={cat.slug}
                      href={`/search?category=${cat.slug}`}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold text-neutral-800 transition-colors hover:bg-neutral-100"
                    >
                      <span>{cat.name}</span>
                      <ChevronRight className="h-4 w-4 text-neutral-400" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 border-t border-neutral-100 pt-4">
              <p className="px-2 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                Tiện ích cá nhân
              </p>
              <button
                type="button"
                onClick={() => handleNavigate("/messages", true)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
              >
                <span className="flex items-center gap-2.5">
                  <MessageCircle className="h-4 w-4 text-neutral-500" /> Tin
                  nhắn
                </span>
                {isAuthenticated && unreadChat > 0 && (
                  <span className="rounded-full bg-(--primaryCus) px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadChat}
                  </span>
                )}
              </button>

              {isAuthenticated && (
                <>
                  <button
                    type="button"
                    onClick={() => handleNavigate("/user?tab=orders", true)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    <ShoppingBag className="h-4 w-4 text-neutral-500" /> Đơn mua
                    của tôi
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate("/user?tab=settings", true)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                  >
                    <User className="h-4 w-4 text-neutral-500" /> Hồ sơ cá nhân
                  </button>
                  {user?.slug && (
                    <button
                      type="button"
                      onClick={() => handleNavigate(`/shop/${user.slug}`)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-neutral-700 hover:bg-neutral-100"
                    >
                      <Store className="h-4 w-4 text-neutral-500" /> Gian hàng
                      của tôi
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {isAuthenticated && (
            <div className="border-t border-neutral-100 p-4">
              <Button
                type="button"
                variant="ghost"
                onClick={handleLogout}
                className="w-full justify-start text-sm font-semibold text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="mr-2 h-4 w-4" /> Đăng xuất
              </Button>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
