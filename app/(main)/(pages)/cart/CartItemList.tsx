"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShoppingBag,
  Trash2,
  Store,
  ChevronRight,
  TicketPercent,
  MessageCircle,
  CreditCard,
  Clock,
} from "lucide-react";

// shad
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "@/components/ui/toast";

// com & interfaces
import CartItemCard from "./CartItemCard";
import { CartItem } from "@/app/interfaces/cart.interfaces";

interface CartItemListProps {
  items?: CartItem[];
  selectedIds?: string[];
  onToggleSelectItem: (id: string) => void;
  onToggleShop: (shopItemIds: string[]) => void;
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemoveItem: (id: string) => void;
  onClearUnavailable: () => void;
  pendingOrderCode?: string | null;
}

export default function CartItemList({
  items = [],
  selectedIds = [],
  onToggleSelectItem,
  onToggleShop,
  onUpdateQuantity,
  onRemoveItem,
  onClearUnavailable,
  pendingOrderCode,
}: CartItemListProps) {
  const availableItems = useMemo(
    () => items.filter((item) => item?.isAvailable),
    [items],
  );
  const unavailableItems = useMemo(
    () => items.filter((item) => !item?.isAvailable),
    [items],
  );

  const [timeLeft, setTimeLeft] = useState<number>(15 * 60);

  useEffect(() => {
    if (!pendingOrderCode) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [pendingOrderCode]);

  const groupedByShop = useMemo(() => {
    return availableItems.reduce(
      (acc, item) => {
        if (!item.product) return acc;
        const sellerObj = item.product.seller;
        const sellerKey =
          sellerObj?.slug || sellerObj?.fullName || "tintage-official";
        const sellerInfo = sellerObj || {
          id: "tintage-official",
          fullName: "Tintage Official Store",
          slug: "#",
        };

        if (!acc[sellerKey]) {
          acc[sellerKey] = { seller: sellerInfo, items: [] };
        }
        acc[sellerKey].items.push(item);
        return acc;
      },
      {} as Record<
        string,
        {
          seller: NonNullable<CartItem["product"]>["seller"];
          items: CartItem[];
        }
      >,
    );
  }, [availableItems]);

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-neutral-300 bg-white p-12 text-center shadow-sm">
        <ShoppingBag className="mx-auto h-12 w-12 text-neutral-300" />
        <p className="mt-4 text-sm font-bold text-neutral-600">
          Giỏ hàng của bạn đang trống
        </p>
        <Link href="/" className="mt-6 inline-block">
          <Button className="cursor-pointer rounded-xl bg-(--primaryCus) px-8 font-bold text-white shadow-md hover:bg-(--primaryCus)/90">
            Tiếp tục mua sắm
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {unavailableItems.length > 0 && !pendingOrderCode && (
        <Alert
          variant="destructive"
          className="rounded-2xl border-red-200 bg-red-50 text-red-600 shadow-sm"
        >
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle className="font-bold">
            Sản phẩm đã thay đổi trạng thái!
          </AlertTitle>
          <AlertDescription className="text-xs font-medium text-red-600/80">
            Có {unavailableItems.length} sản phẩm trong giỏ đã hết hàng. Vui
            lòng xóa để tiếp tục thanh toán.
          </AlertDescription>
        </Alert>
      )}

      {Object.values(groupedByShop).map((shopGroup, index) => {
        const { seller, items: shopItems } = shopGroup;
        const shopItemIds = shopItems.map((i) => i.product!.id);
        const isAllSelected =
          shopItemIds.length > 0 &&
          shopItemIds.every((id) => selectedIds.includes(id));

        return (
          <div
            key={seller?.slug || index}
            className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-neutral-100 bg-neutral-50/80 px-3.5 py-2.5 sm:px-5 sm:py-3">
              <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={() => onToggleShop(shopItemIds)}
                  className="shrink-0 data-[state=checked]:border-(--primaryCus) data-[state=checked]:bg-(--primaryCus)"
                />
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <Link
                    href={`/shop/${seller?.slug || "#"}`}
                    className="group flex min-w-0 items-center gap-1.5 transition-colors hover:text-(--primaryCus)"
                  >
                    <Store
                      size={15}
                      className="shrink-0 text-neutral-500 group-hover:text-(--primaryCus)"
                    />
                    <span className="truncate text-xs font-bold text-neutral-900 group-hover:text-(--primaryCus) sm:text-sm">
                      {seller?.fullName || "Shop"}
                    </span>
                    <ChevronRight
                      size={14}
                      className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                  <div className="h-3 w-px shrink-0 bg-neutral-300" />
                  <button
                    type="button"
                    onClick={() => alert(`Mở chat với ${seller?.fullName}`)}
                    className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-(--primaryCus) hover:underline"
                  >
                    <MessageCircle size={13} />
                    <span className="hidden min-[380px]:inline">Chat</span>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  toast.add({
                    type: "success",
                    description: "Hiện tại chưa có voucher của shop này <3",
                  })
                }
                className="group flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2 py-1 transition-all hover:border-red-400 hover:bg-red-50 hover:shadow-sm sm:gap-1.5 sm:px-2.5 sm:py-1.5"
              >
                <TicketPercent
                  size={14}
                  className="text-red-500 transition-transform group-hover:scale-110"
                />
                <span className="text-[10px] font-bold tracking-wide text-red-600 uppercase">
                  <span className="sm:hidden">Voucher</span>
                  <span className="hidden sm:inline">Voucher Shop</span>
                </span>
              </button>
            </div>

            <div className="flex flex-col divide-y divide-neutral-100 px-2 sm:px-5">
              {shopItems.map((item) => (
                <div key={item.product!.id} className="py-4">
                  <CartItemCard
                    item={item}
                    isSelected={selectedIds.includes(item.product!.id)}
                    onToggleSelect={onToggleSelectItem}
                    onUpdateQuantity={onUpdateQuantity}
                    onRemove={onRemoveItem}
                  />
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {unavailableItems.length > 0 && (
        <div
          className={`mt-8 overflow-hidden rounded-3xl border transition-all ${pendingOrderCode ? "border-orange-200 bg-orange-50/50 shadow-md" : "border-neutral-200 bg-neutral-50 opacity-80 shadow-sm grayscale hover:opacity-100 hover:grayscale-0"}`}
        >
          <div
            className={`flex flex-col justify-between gap-4 border-b px-5 py-4 sm:flex-row sm:items-center ${pendingOrderCode ? "border-orange-200 bg-orange-100/50" : "border-neutral-200 bg-neutral-100"}`}
          >
            <div>
              <h3
                className={`flex items-center gap-2 text-sm font-bold tracking-wide uppercase ${pendingOrderCode ? "text-orange-700" : "text-neutral-600"}`}
              >
                {pendingOrderCode ? <Clock size={16} /> : null}
                {pendingOrderCode
                  ? "Sản phẩm đang được giữ chỗ"
                  : `Sản phẩm không khả dụng (${unavailableItems.length})`}
              </h3>
              {pendingOrderCode && (
                <p className="mt-1 text-xs font-medium text-orange-600/90">
                  Các sản phẩm bên dưới đang nằm trong đơn chờ thanh toán của
                  bạn.
                </p>
              )}
            </div>

            {pendingOrderCode ? (
              <Link
                href={`/thank-you?orderCode=${pendingOrderCode}&retry=true`}
                className="shrink-0"
              >
                <Button className="h-9 w-full rounded-xl bg-orange-500 text-xs font-bold tracking-wider text-white uppercase shadow-md hover:bg-orange-600 sm:w-auto">
                  <CreditCard size={14} className="mr-1.5" /> Thanh toán tiếp
                  đơn hàng
                </Button>
              </Link>
            ) : (
              <button
                onClick={onClearUnavailable}
                className="flex cursor-pointer items-center gap-1.5 text-xs font-bold text-red-500 transition-colors hover:text-red-700 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" /> Xóa tất cả
              </button>
            )}
          </div>

          <div className="flex flex-col divide-y divide-orange-100 px-2 sm:px-5">
            {unavailableItems.map(
              (item) =>
                item.product && (
                  <div
                    key={item.product.id}
                    className="pointer-events-none py-4"
                  >
                    <CartItemCard
                      item={item}
                      isSelected={false}
                      onToggleSelect={() => {}}
                      onUpdateQuantity={() => {}}
                      onRemove={onRemoveItem}
                      isPendingReserve={!!pendingOrderCode}
                      timeLeft={timeLeft}
                    />
                  </div>
                ),
            )}
          </div>
        </div>
      )}
    </div>
  );
}
