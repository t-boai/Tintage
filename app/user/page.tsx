import { Suspense } from "react";
import { Loader2 } from "lucide-react";

// com & helpers
import UserContainer from "@/app/user/UserContainer";
import { constructMetadata } from "@/app/helper/metadata";

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

const TAB_TITLES: Record<string, string> = {
  settings: "Cài đặt tài khoản",
  "seller-orders": "Quản lý đơn bán",
  selling: "Gian hàng của tôi",
  sold: "Sản phẩm đã bán",
  "buyer-orders": "Đơn mua của tôi",
};

export async function generateMetadata({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const tab =
    typeof resolvedSearchParams?.tab === "string"
      ? resolvedSearchParams.tab
      : "";

  const tabTitle = TAB_TITLES[tab] || "Hồ sơ cá nhân";

  return constructMetadata({
    title: tabTitle,
    description:
      "Xem và quản lý thông tin tài khoản, đơn mua hàng, đánh giá và gian hàng của bạn tại TINTAGE.",
    noIndex: true,
  });
}

export default function UserPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
        </div>
      }
    >
      <UserContainer />
    </Suspense>
  );
}
