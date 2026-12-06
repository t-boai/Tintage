"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { toast } from "@/components/ui/toast";
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import {
  openAuthModal,
  openShopLocationModal,
} from "@/app/redux/slices/authSlice";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireSeller?: boolean;
}

function ProtectedRouteInner({
  children,
  requireSeller = false,
}: ProtectedRouteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const { user, isAuthenticated, isLoading } = useAppSelector(
    (state) => state.auth,
  );
  const handledRef = React.useRef(false);

  const isSellerReady = Boolean(
    user?.isVerifiedSeller || user?.shopLocation?.province,
  );

  React.useEffect(() => {
    if (isLoading || handledRef.current) return;

    const query = searchParams?.toString();
    const currentFullPath = query ? `${pathname}?${query}` : pathname;

    if (!isAuthenticated || !user) {
      handledRef.current = true;
      toast.add({
        type: "info",
        description: "Vui lòng đăng nhập để truy cập trang này nhé <3",
      });
      dispatch(openAuthModal({ tab: "login", redirectTo: currentFullPath }));
      router.replace("/");
      return;
    }

    if (requireSeller && !isSellerReady) {
      handledRef.current = true;
      toast.add({
        type: "info",
        description: "Vui lòng cập nhật địa chỉ kho để mở tính năng người bán.",
      });
      dispatch(openShopLocationModal(currentFullPath));
      router.replace("/user?tab=settings");
    }
  }, [
    isLoading,
    isAuthenticated,
    user,
    requireSeller,
    isSellerReady,
    pathname,
    searchParams,
    dispatch,
    router,
  ]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-[65vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
        <p className="text-xs font-medium text-neutral-500">
          Đang kiểm tra phiên đăng nhập...
        </p>
      </div>
    );
  }

  if (requireSeller && !isSellerReady) {
    return (
      <div className="flex min-h-[65vh] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
      </div>
    );
  }

  return <>{children}</>;
}

export default function ProtectedRoute({
  children,
  requireSeller = false,
}: ProtectedRouteProps) {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-[65vh] w-full items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
        </div>
      }
    >
      <ProtectedRouteInner requireSeller={requireSeller}>
        {children}
      </ProtectedRouteInner>
    </React.Suspense>
  );
}
