"use client";

import * as React from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { Loader2 } from "lucide-react";

// shad
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { GoogleIcon } from "@/app/config/iconsSvg.config";

// redux
import { useAppDispatch } from "@/app/redux/hook";
import { setUser, closeAuthModal } from "@/app/redux/slices/authSlice";

// service
import { authService } from "@/app/services/authService";

export default function GoogleLoginButton() {
  const dispatch = useAppDispatch();
  const [isLoading, setIsLoading] = React.useState(false);

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        const res = await authService.googleLogin(tokenResponse.access_token);

        if (res.user) {
          dispatch(setUser(res.user));
          dispatch(closeAuthModal());
          toast.add({
            type: "success",
            description: "Đăng nhập Google thành công!",
          });
        }
      } catch (error: unknown) {
        let errorMsg = "Lỗi đăng nhập Google.";

        if (typeof error === "object" && error !== null) {
          const errObj = error as Record<string, unknown>;

          const response = errObj.response as
            Record<string, unknown> | undefined;

          const data = response?.data as Record<string, unknown> | undefined;

          if (data && typeof data.message === "string") {
            errorMsg = data.message;
          } else if (typeof errObj.message === "string") {
            errorMsg = errObj.message;
          }
        } else if (error instanceof Error) {
          errorMsg = error.message;
        }

        toast.add({ type: "error", description: errorMsg });
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      toast.add({
        type: "error",
        description: "Người dùng đã hủy hoặc có lỗi xảy ra.",
      });
    },
  });

  return (
    <Button
      type="button"
      variant="outline"
      disabled={isLoading}
      onClick={() => login()}
      className="h-11 w-full cursor-pointer rounded-xl border-neutral-200 text-xs font-semibold text-neutral-700 transition-all hover:bg-neutral-50 active:scale-[0.98]"
    >
      {isLoading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <GoogleIcon className="mr-2 h-4 w-4" />
      )}
      Google
    </Button>
  );
}
