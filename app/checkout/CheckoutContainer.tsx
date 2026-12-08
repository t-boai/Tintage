"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, ShieldCheck, CheckCircle2, Loader2 } from "lucide-react";

// shad
import { Badge } from "@/components/ui/badge";

// com
import OrderSummarySection from "@/app/checkout/OrderSummarySection";
import OrderingProcess from "@/app/components/orderingProcess/OrderingProcess";
import { CheckoutTimer } from "@/app/checkout/CheckoutTimer";
import AddressSection from "@/app/checkout/AddressSection";
import { PaymentSkeleton } from "@/app/components/skeleton/PaymentSkeleton";
import { OrderShippingSkeleton } from "@/app/components/skeleton/OrderShippingSkeleton";

// hook
import { useCheckout } from "@/app/checkout/useCheckout";

const OrderShippingSection = dynamic(
  () => import("@/app/checkout/OrderShippingSection"),
  {
    ssr: false,
    loading: () => <OrderShippingSkeleton />,
  },
);

const PaymentSection = dynamic(() => import("@/app/checkout/PaymentSection"), {
  ssr: false,
  loading: () => <PaymentSkeleton />,
});

interface CheckoutContainerProps {
  checkoutToken: string;
}

export default function CheckoutContainer({
  checkoutToken,
}: CheckoutContainerProps) {
  const {
    isFetchingSession,
    expiresIn,
    activeAddress,
    reduxAddresses,
    isAddingAddress,
    cartSubOrders,
    shippingMethods,
    paymentMethod,
    shopVouchers,
    systemVoucher,
    isCalculatingShipping,
    isPlacingOrder,
    totals,
    setPaymentMethod,
    handleSelectAddress,
    handleAddNewAddress,
    handleSelectShipping,
    handlePlaceOrder,
    handleSessionExpire,
  } = useCheckout(checkoutToken);

  if (isFetchingSession) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center bg-[#F4F4F5]">
        <Loader2 className="h-10 w-10 animate-spin text-(--primaryCus)" />
        <p className="mt-4 animate-pulse text-sm font-bold text-neutral-500">
          Đang tải dữ liệu đơn hàng...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F4F5] pt-4 pb-20 text-neutral-800 sm:pt-6 sm:pb-24 md:pt-8">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4 md:px-6 lg:px-8 2xl:max-w-345">
        <div className="mb-4 flex items-center justify-between gap-2 sm:mb-8 md:mb-10">
          <Link
            href="/cart"
            className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-neutral-500 transition-colors hover:text-(--primaryCus)"
          >
            <ArrowLeft size={16} />{" "}
            <span className="hidden sm:inline">Quay lại giỏ hàng</span>
          </Link>
          <OrderingProcess currentStep={2} />
          <div className="w-4 shrink-0 sm:w-32" aria-hidden="true" />
        </div>

        {expiresIn !== null && expiresIn > 0 && (
          <CheckoutTimer
            initialSeconds={expiresIn}
            onExpire={handleSessionExpire}
          />
        )}

        <div className="grid grid-cols-1 items-start gap-5 sm:gap-6 lg:grid-cols-12 xl:gap-8">
          <div className="space-y-4 sm:space-y-6 lg:col-span-8">
            <AddressSection
              activeAddress={activeAddress}
              addressBook={reduxAddresses}
              isSaving={isAddingAddress}
              onSelectAddress={handleSelectAddress}
              onAddNewAddress={handleAddNewAddress}
            />

            <OrderShippingSection
              subOrders={cartSubOrders}
              shippingMethods={shippingMethods}
              onSelectShipping={handleSelectShipping}
              shopVouchers={shopVouchers}
            />

            <div className="relative overflow-hidden rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3.5 sm:pb-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-emerald-600"
                  />
                  <h2 className="text-sm font-bold text-neutral-900 sm:text-base">
                    TINTAGE Authentication Hub™
                  </h2>
                </div>
                <Badge className="inline-flex h-auto items-center rounded-full border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] leading-none text-emerald-600 hover:bg-emerald-50">
                  Bảo vệ miễn phí
                </Badge>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-neutral-900">
                    <CheckCircle2 size={14} className="text-emerald-500" /> Giám
                    định chuyên sâu 2 lớp
                  </p>
                  <p className="mt-1.5 pl-5 text-xs leading-relaxed text-neutral-500">
                    Đội ngũ chuyên gia và AI Spectral loại bỏ 100% rủi ro hàng
                    giả trước khi gửi đến bạn.
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-neutral-900">
                    <CheckCircle2 size={14} className="text-emerald-500" /> Cấp
                    chứng nhận sở hữu NFT
                  </p>
                  <p className="mt-1.5 pl-5 text-xs leading-relaxed text-neutral-500">
                    Mỗi sản phẩm đi kèm một thẻ NFC vật lý và một chứng nhận
                    điện tử lưu trên Blockchain.
                  </p>
                </div>
              </div>
            </div>

            <PaymentSection
              paymentMethod={paymentMethod}
              onSelectPayment={setPaymentMethod}
            />
          </div>

          <div className="relative self-stretch lg:col-span-4">
            {isCalculatingShipping && (
              <div className="absolute inset-0 z-50 flex items-center justify-center rounded-2xl bg-white/50 backdrop-blur-[1px]">
                <Loader2
                  size={32}
                  className="animate-spin text-(--primaryCus)"
                />
              </div>
            )}
            <OrderSummarySection
              totalItems={totals.totalItems}
              totalItemsPrice={totals.totalItemsPrice}
              totalShippingFee={totals.totalShippingFee}
              totalShippingDiscount={totals.totalShippingDiscount}
              totalDiscount={totals.totalDiscount}
              grandTotal={totals.grandTotal}
              hasAddress={!!activeAddress}
              isPlacingOrder={isPlacingOrder}
              onPlaceOrder={handlePlaceOrder}
              systemVoucher={systemVoucher}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
