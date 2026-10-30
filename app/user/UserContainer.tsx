"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((state) => state.auth);

  const currentTab = searchParams.get("tab") || "settings";

  React.useEffect(() => {
    if (!isLoading && !user) {
      router.replace("/");
    }
  }, [isLoading, user, router]);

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

  if (!user) {
    router.replace("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] pt-8 pb-20">
      <div className="mx-auto max-w-300 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <UserSidebar user={user} currentTab={currentTab} />
          </div>

          <div className="lg:col-span-9">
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
