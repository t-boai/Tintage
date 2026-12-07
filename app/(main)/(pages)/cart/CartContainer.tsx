"use client";

import { useMemo, useState, useEffect } from "react";

// com
import OrderingProcess from "@/app/components/orderingProcess/OrderingProcess";
import CartPageSkeleton from "@/app/components/skeleton/CartPageSkeleton";
import SelectItems from "@/app/components/selectItems/SelectItems";

// page & hooks
import CartItemList from "@/app/(main)/(pages)/cart/CartItemList";
import CartSummary from "@/app/(main)/(pages)/cart/CartSummary";
import { useCartPage } from "@/app/(main)/(pages)/cart/useCartPage";

// Service
import { orderService } from "@/app/services/orderService";

export default function CartContainer() {
  const {
    items,
    isLoading,
    availableItems,
    selectedIds,
    isAllSelected,
    isCheckingOut,
    subtotal,
    handleToggleSelectAll,
    handleToggleSelectItem,
    handleToggleShop,
    handleUpdateQuantity,
    handleRemoveItem,
    handleRemoveSelectedItems,
    handleClearUnavailableItems,
    handleCheckout,
  } = useCartPage();

  const [pendingOrderCode, setPendingOrderCode] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchPendingOrder = async () => {
      try {
        const res = await orderService.getLatestPendingOrder();
        if (isMounted && res?.data?.orderCode) {
          setPendingOrderCode(res.data.orderCode);
        }
      } catch (error) {
        console.error("Lỗi khi tìm đơn hàng đang treo:", error);
      }
    };
    fetchPendingOrder();
    return () => {
      isMounted = false;
    };
  }, []);

  const selectedShopCount = useMemo(() => {
    const selectedAvailableItems = availableItems.filter(
      (item) => item.product && selectedIds.includes(item.product.id),
    );
    const shopIds = new Set(
      selectedAvailableItems.map(
        (item) => item.product!.seller?.slug || "tintage",
      ),
    );
    return shopIds.size;
  }, [availableItems, selectedIds]);

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-4 text-neutral-800 sm:py-6 lg:py-8">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4 md:px-6 lg:px-8 2xl:max-w-345">
        <OrderingProcess currentStep={1} />

        <div className="mt-4 mb-4 flex flex-wrap items-center justify-between gap-2 sm:mt-6 sm:mb-6 sm:gap-4 lg:mt-8">
          <div className="flex items-baseline gap-2.5 sm:items-center sm:gap-3">
            <span className="text-xl font-bold tracking-tight text-neutral-900 sm:text-2xl md:text-3xl">
              Giỏ hàng
            </span>
            {!isLoading && (
              <span className="text-xs font-semibold text-neutral-400 sm:text-sm">
                ({items.length} sản phẩm)
              </span>
            )}
          </div>
        </div>

        {isLoading ? (
          <CartPageSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 xl:gap-8">
            <div className="space-y-4 lg:col-span-8">
              {/* <FreeshipProcess subtotal={subtotal} /> */}

              <SelectItems
                totalCount={availableItems.length}
                selectedCount={selectedIds.length}
                isAllSelected={isAllSelected}
                disabled={availableItems.length === 0}
                onToggleSelectAll={handleToggleSelectAll}
                onRemoveSelected={handleRemoveSelectedItems}
              />

              <CartItemList
                items={items}
                selectedIds={selectedIds}
                onToggleSelectItem={handleToggleSelectItem}
                onToggleShop={handleToggleShop}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearUnavailable={handleClearUnavailableItems}
                pendingOrderCode={pendingOrderCode}
              />
            </div>

            <div className="lg:col-span-4">
              <CartSummary
                selectedCount={selectedIds.length}
                selectedShopCount={selectedShopCount}
                subtotal={subtotal}
                onCheckout={handleCheckout}
                isCheckingOut={isCheckingOut}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
