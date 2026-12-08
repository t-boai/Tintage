"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { setUser } from "@/app/redux/slices/authSlice";
import { authService } from "@/app/services/authService";

// com
import UserSidebar from "@/app/user/UserSidebar";
import { TabUserSkeleton } from "@/app/components/skeleton/TabUserSkeleton";

const SettingsTab = dynamic(() => import("@/app/user/SettingsTab"), {
  loading: () => <TabUserSkeleton />,
});
const OrdersTab = dynamic(() => import("@/app/user/OrdersTab"), {
  loading: () => <TabUserSkeleton />,
});
const SellingTab = dynamic(() => import("@/app/user/SellingTab"), {
  loading: () => <TabUserSkeleton />,
});
const BuyerOrdersTab = dynamic(() => import("@/app/user/BuyerOrdersTab"), {
  loading: () => <TabUserSkeleton />,
});

export default function UserContainer() {
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((state) => state.auth);

  const currentTab = searchParams.get("tab") || "settings";

  // Background Sync Data
  React.useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;

    const fetchFreshProfile = async () => {
      try {
        const res = await authService.getProfile();
        if (res.data && isMounted) {
          dispatch(setUser(res.data));
        }
      } catch (error) {
        console.error("Lỗi đồng bộ dữ liệu User:", error);
      }
    };

    fetchFreshProfile();
    return () => {
      isMounted = false;
    };
  }, [user?.id, dispatch]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-neutral-50/50">
        <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] pt-4 pb-16 sm:pt-6 md:pt-8 md:pb-20">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 xl:max-w-7xl 2xl:max-w-345">
        <div className="mb-3 sm:mb-5">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-xl border border-neutral-200/80 bg-white px-3 py-2 text-xs font-bold text-neutral-600 shadow-2xs transition-colors hover:border-(--primaryCus)/30 hover:text-(--primaryCus) sm:px-3.5 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Về trang chủ</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12 xl:gap-8">
          <div className="lg:sticky lg:top-24 lg:col-span-3">
            <UserSidebar user={user} currentTab={currentTab} />
          </div>

          <div className="min-w-0 lg:col-span-9">
            {currentTab === "settings" && <SettingsTab />}
            {currentTab === "seller-orders" && <OrdersTab />}
            {currentTab === "selling" && <SellingTab />}
            {currentTab === "buyer-orders" && <BuyerOrdersTab />}
          </div>
        </div>
      </div>
    </div>
  );
}
