"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronDown, Minus, Plus, Trash2 } from "lucide-react";

// shad
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";

// helpers & interfaces
import { formatPrice } from "@/app/helper/format-price";
import { getSafeImageUrl } from "@/app/helper/get-safe-image-url.helper";
import { CartItem } from "@/app/interfaces/cart.interfaces";

interface CartItemCardProps {
  item: CartItem;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onUpdateQuantity: (id: string, newQty: number) => void;
  onRemove: (id: string) => void;
  isPendingReserve?: boolean;
  timeLeft?: number;
}

export default function CartItemCardComponent({
  item,
  isSelected,
  onToggleSelect,
  onUpdateQuantity,
  onRemove,
  isPendingReserve = false,
  timeLeft = 0,
}: CartItemCardProps) {
  const { product, quantity, isAvailable } = item;
  if (!product) return null;

  const productId = product.id;
  const stock = product.stock ?? 0;
  const isReachedMaxStock = quantity >= stock;

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const safeImageUrl = getSafeImageUrl(product.image);

  return (
    <div
      className={`relative flex flex-row items-start gap-2.5 rounded-xl bg-white p-1.5 transition-all sm:gap-4 sm:p-2 ${
        isSelected ? "bg-red-50/40" : ""
      } ${!isAvailable && !isPendingReserve ? "opacity-60 grayscale-20" : ""}`}
    >
      <div className="shrink-0 pt-7 min-[380px]:pt-9 sm:pt-11">
        <Checkbox
          checked={isSelected}
          onCheckedChange={() => onToggleSelect(productId)}
          disabled={!isAvailable}
          className="data-[state=checked]:border-(--primaryCus) data-[state=checked]:bg-(--primaryCus)"
        />
      </div>

      <Link
        href={`/products/${product.slug || "#"}`}
        className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50 min-[380px]:h-24 min-[380px]:w-24 sm:h-28 sm:w-28"
      >
        <Image
          src={safeImageUrl}
          alt={product.name || "Sản phẩm"}
          fill
          sizes="(max-width: 380px) 80px, (max-width: 640px) 96px, 112px"
          className="object-cover"
          unoptimized
        />
        {!isAvailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
            <Badge
              className={`px-1.5 py-0.5 text-center text-[9px] leading-tight text-white sm:px-2 sm:text-[10px] ${
                isPendingReserve
                  ? "bg-orange-500 shadow-md hover:bg-orange-500"
                  : "bg-black/90 hover:bg-black/90"
              }`}
            >
              {isPendingReserve
                ? "ĐANG GIỮ CHỖ"
                : item.reason?.toUpperCase() || "ĐÃ BÁN HẾT"}
            </Badge>
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5 sm:py-1">
        <div>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0 flex-1">
              <span className="block font-mono text-[10px] font-black tracking-widest text-neutral-400 uppercase">
                {product.brand || "VINTAGE"}
              </span>
              <Link href={`/products/${product.slug || "#"}`}>
                <h3
                  className={`mt-0.5 line-clamp-2 text-xs leading-snug font-bold transition-colors hover:text-(--primaryCus) sm:text-sm ${
                    !isAvailable
                      ? isPendingReserve
                        ? "text-orange-700"
                        : "text-neutral-500"
                      : "text-neutral-900"
                  }`}
                >
                  {product.name}
                </h3>
              </Link>
            </div>

            <div className="flex items-baseline gap-1.5 sm:block sm:shrink-0 sm:text-right">
              <span
                className={`block text-sm font-black sm:text-base ${
                  !isAvailable && !isPendingReserve
                    ? "text-neutral-400 line-through"
                    : "text-(--primaryCus) sm:text-neutral-900"
                }`}
              >
                {formatPrice(product.price)}
              </span>
              {product.originalPrice &&
                product.originalPrice > product.price && (
                  <span className="text-[10px] text-neutral-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
            </div>
          </div>

          {isAvailable && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:mt-2 sm:gap-2">
              <button
                type="button"
                className="group flex items-center gap-1 rounded-md bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-800 sm:py-1 sm:text-[11px]"
              >
                {product.size || "FreeSize"}{" "}
                <ChevronDown size={12} className="text-neutral-400" />
              </button>
              {product.condition && (
                <span className="rounded-md border border-neutral-200 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-600 sm:px-2">
                  {product.condition}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 sm:mt-4 sm:items-end">
          {isAvailable ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex items-center rounded-lg border border-neutral-200 bg-white">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(productId, quantity - 1)}
                  disabled={quantity <= 1}
                  className="cursor-pointer p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30 sm:p-1.5"
                >
                  <Minus size={12} />
                </button>
                <span className="w-6 text-center text-xs font-bold text-neutral-800 sm:w-8">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(productId, quantity + 1)}
                  disabled={isReachedMaxStock}
                  className="cursor-pointer p-1 text-neutral-500 hover:bg-neutral-100 disabled:opacity-30 sm:p-1.5"
                >
                  <Plus size={12} />
                </button>
              </div>
              <span className="text-[10px] font-medium whitespace-nowrap text-neutral-400">
                Kho: {stock}
              </span>
            </div>
          ) : (
            <span
              className={`truncate text-[11px] font-bold sm:text-xs ${
                isPendingReserve ? "text-orange-600" : "text-red-500"
              }`}
            >
              {isPendingReserve
                ? `Còn lại: ${formatTime(timeLeft)}`
                : item.reason || "Sản phẩm hiện không khả dụng"}
            </span>
          )}

          <button
            type="button"
            onClick={() => onRemove(productId)}
            aria-label="Xóa sản phẩm"
            className="flex shrink-0 cursor-pointer items-center gap-1 rounded-lg p-1 text-[11px] font-semibold text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600 sm:p-0 sm:hover:bg-transparent"
          >
            <Trash2 size={14} /> <span className="hidden sm:inline">Xóa</span>
          </button>
        </div>
      </div>
    </div>
  );
}
