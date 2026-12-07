"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Store,
  BadgeCheck,
  MapPin,
  Calendar,
  Star,
  Package,
  CheckCircle2,
  MessagesSquare,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Eye,
  ArrowUpRight,
  RotateCcw,
  Share2,
} from "lucide-react";

// shad
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import ProductCard from "@/app/components/productCard/productCard";
import ProductCardSkeleton from "@/app/components/skeleton/ProductCardSkeleton";

// interfaces & services & helpers
import { ShopProfileData } from "@/app/interfaces/shop.interfaces";
import { MappedShopProductsResult } from "@/app/services/shopService";
import { formatDate } from "@/app/helper/format.helper";
import { useShopStorefront, ShopSortOption } from "./hooks/useShopStorefront";

interface ShopContainerProps {
  initialData: ShopProfileData;
  initialProductsData: MappedShopProductsResult | null;
}

const SORT_OPTIONS: Array<{ value: ShopSortOption; label: string }> = [
  { value: "newest", label: "Mới nhất" },
  { value: "popular", label: "Nổi bật" },
  { value: "price_asc", label: "Giá thấp → cao" },
  { value: "price_desc", label: "Giá cao → thấp" },
];

const QUICK_PRICE_CHIPS: Array<{
  label: string;
  min?: number;
  max?: number;
}> = [
  { label: "Dưới 200k", max: 200000 },
  { label: "200k – 500k", min: 200000, max: 500000 },
  { label: "Trên 500k", min: 500000 },
];

export default function ShopContainer({
  initialData,
  initialProductsData,
}: ShopContainerProps) {
  const {
    shop,
    stats,
    isOwner,
    activeTab,
    setActiveTab,
    sort,
    setSort,
    page,
    setPage,
    searchInput,
    setSearchInput,
    minPriceFormatted,
    maxPriceFormatted,
    handleMinPriceChange,
    handleMaxPriceChange,
    appliedPrice,
    applyQuickPriceRange,
    handleApplyPriceFilter,
    handleResetFilters,
    hasActiveFilters,
    products,
    totalPages,
    totalItems,
    isLoadingProducts,
    isStartingChat,
    handleShareShop,
    handleChatNow,
  } = useShopStorefront(initialData, initialProductsData);

  return (
    <div className="min-h-screen bg-[#FAFAFA] py-4 text-neutral-900 sm:py-6 lg:py-8">
      <div className="container mx-auto space-y-4 px-3 sm:space-y-6 sm:px-4 md:px-6 lg:px-8 2xl:max-w-345">
        {isOwner && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 sm:flex-row sm:items-center sm:px-5 sm:py-3.5">
            <div className="flex items-start gap-2.5 text-xs font-semibold text-amber-900 sm:items-center sm:text-sm">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 sm:mt-0" />
              <span>
                Bạn đang xem gian hàng của chính mình dưới góc nhìn khách hàng.
              </span>
            </div>
            <Link
              href="/user?tab=selling"
              className="w-full shrink-0 sm:w-auto"
            >
              <Button
                size="sm"
                className="w-full rounded-xl bg-neutral-900 text-xs font-bold text-white hover:bg-neutral-800 sm:w-auto"
              >
                Quản lý gian hàng <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-neutral-200/80 bg-white shadow-sm sm:rounded-3xl">
          <div className="flex flex-col justify-between gap-4 p-4 sm:gap-6 sm:p-6 md:flex-row md:items-center md:p-8">
            <div className="flex min-w-0 items-center gap-3.5 sm:gap-5">
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-neutral-100 bg-neutral-50 shadow-sm min-[380px]:h-20 min-[380px]:w-20 sm:h-24 sm:w-24">
                {shop.avatar ? (
                  <Image
                    src={shop.avatar}
                    alt={shop.fullName}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <Store className="h-8 w-8 text-neutral-400 sm:h-10 sm:w-10" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h1 className="truncate text-lg font-black tracking-tight text-neutral-900 sm:text-xl md:text-2xl">
                    {shop.fullName}
                  </h1>
                  <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-blue-500 sm:h-5 sm:w-5" />
                  {shop.sellerRole !== "individual" && (
                    <Badge className="inline-flex h-auto items-center justify-center rounded-md border-none bg-(--primaryCus) px-2 py-0.5 text-[10px] leading-none font-extrabold tracking-wider text-white uppercase">
                      {shop.sellerRole === "mall" ? "MALL" : "PRO"}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-neutral-500 sm:gap-x-4 sm:gap-y-1.5 sm:text-xs">
                  {shop.province && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                      {shop.province}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                    Tham gia {formatDate(shop.joinedAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex w-full shrink-0 items-center gap-2.5 md:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={handleShareShop}
                className="h-10 flex-1 rounded-xl border-neutral-200 px-4 text-xs font-bold text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 sm:h-11 sm:text-sm md:flex-initial"
              >
                <Share2 className="mr-1.5 h-4 w-4 sm:mr-2" /> Chia sẻ
              </Button>

              {!isOwner && (
                <Button
                  type="button"
                  disabled={isStartingChat}
                  onClick={handleChatNow}
                  className="h-10 flex-1 rounded-xl bg-(--primaryCus) px-5 text-xs font-bold text-white shadow-sm hover:bg-(--primaryHov) sm:h-11 sm:px-6 sm:text-sm md:flex-initial"
                >
                  {isStartingChat ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin sm:mr-2" />
                  ) : (
                    <MessagesSquare className="mr-1.5 h-4 w-4 sm:mr-2" />
                  )}
                  Chat ngay
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-neutral-100 border-t border-neutral-100 bg-neutral-50/60 py-3 text-center sm:py-4">
            <div className="px-1.5 sm:px-2">
              <span className="flex items-center justify-center gap-1 text-[10px] font-bold tracking-wider text-neutral-400 uppercase sm:text-[11px]">
                <Package className="hidden h-3.5 w-3.5 text-(--primaryCus) min-[380px]:inline" />{" "}
                Đang bán
              </span>
              <p className="mt-1 text-base font-black text-neutral-900 sm:text-lg">
                {stats.activeProducts}
              </p>
            </div>
            <div className="px-1.5 sm:px-2">
              <span className="flex items-center justify-center gap-1 text-[10px] font-bold tracking-wider text-neutral-400 uppercase sm:text-[11px]">
                <CheckCircle2 className="hidden h-3.5 w-3.5 text-emerald-500 min-[380px]:inline" />{" "}
                Đã bán
              </span>
              <p className="mt-1 text-base font-black text-neutral-900 sm:text-lg">
                {stats.soldProducts}
              </p>
            </div>
            <div className="px-1.5 sm:px-2">
              <span className="flex items-center justify-center gap-1 text-[10px] font-bold tracking-wider text-neutral-400 uppercase sm:text-[11px]">
                <Star className="hidden h-3.5 w-3.5 fill-yellow-400 text-yellow-400 min-[380px]:inline" />{" "}
                Đánh giá
              </span>
              <p className="mt-1 text-base font-black text-neutral-900 sm:text-lg">
                {shop.sellerRating.toFixed(1)}{" "}
                <span className="text-[11px] font-semibold text-neutral-400 sm:text-xs">
                  ({shop.reviewCount})
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200/80 bg-white p-3.5 shadow-sm sm:rounded-3xl sm:p-6">
          <div className="flex flex-col justify-between gap-3.5 border-b border-neutral-100 pb-4 sm:gap-4 lg:flex-row lg:items-center">
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <button
                type="button"
                onClick={() => setActiveTab("active")}
                className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:flex-initial sm:px-4 sm:py-2.5 sm:text-sm ${
                  activeTab === "active"
                    ? "bg-(--primaryCus) text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                Đang bán ({stats.activeProducts})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("sold")}
                className={`flex-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors sm:flex-initial sm:px-4 sm:py-2.5 sm:text-sm ${
                  activeTab === "sold"
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                Đã bán ({stats.soldProducts})
              </button>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-3">
              <div className="relative w-full sm:w-60 xl:w-64">
                <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-neutral-400 sm:top-3" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm trong gian hàng..."
                  className="h-9.5 rounded-xl border-neutral-200 bg-neutral-50 pl-10 text-sm focus-visible:ring-(--primaryCus) sm:h-10"
                />
              </div>

              <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSort(opt.value)}
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:py-2 ${
                      sort === opt.value
                        ? "border-(--primaryCus) bg-red-50/70 text-(--primaryCus)"
                        : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleApplyPriceFilter}
            className="mt-3.5 flex flex-col justify-between gap-3 sm:mt-4 lg:flex-row lg:items-center"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex w-full items-center gap-1.5 text-xs font-bold text-neutral-500 sm:w-auto">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Khoảng giá:
              </span>

              <div className="relative min-w-0 flex-1 sm:w-32 sm:flex-initial">
                <Input
                  type="text"
                  inputMode="numeric"
                  value={minPriceFormatted}
                  onChange={(e) => handleMinPriceChange(e.target.value)}
                  placeholder="Từ"
                  className="h-9 rounded-xl border-neutral-200 bg-neutral-50 pr-6 text-xs font-semibold"
                />
                {minPriceFormatted && (
                  <span className="pointer-events-none absolute top-2.5 right-2.5 text-xs font-bold text-neutral-400">
                    đ
                  </span>
                )}
              </div>

              <span className="shrink-0 text-neutral-400">-</span>

              <div className="relative min-w-0 flex-1 sm:w-32 sm:flex-initial">
                <Input
                  type="text"
                  inputMode="numeric"
                  value={maxPriceFormatted}
                  onChange={(e) => handleMaxPriceChange(e.target.value)}
                  placeholder="Đến"
                  className="h-9 rounded-xl border-neutral-200 bg-neutral-50 pr-6 text-xs font-semibold"
                />
                {maxPriceFormatted && (
                  <span className="pointer-events-none absolute top-2.5 right-2.5 text-xs font-bold text-neutral-400">
                    đ
                  </span>
                )}
              </div>

              <Button
                type="submit"
                size="sm"
                variant="outline"
                className="h-9 shrink-0 rounded-xl border-neutral-300 text-xs font-bold hover:border-(--primaryCus) hover:text-(--primaryCus)"
              >
                Áp dụng
              </Button>

              <div className="hidden items-center gap-1.5 lg:flex">
                {QUICK_PRICE_CHIPS.map((chip) => {
                  const isSelected =
                    appliedPrice.min === chip.min &&
                    appliedPrice.max === chip.max;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => applyQuickPriceRange(chip.min, chip.max)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        isSelected
                          ? "border-(--primaryCus) bg-red-50 text-(--primaryCus)"
                          : "border-neutral-200 bg-neutral-50 text-neutral-600 hover:border-neutral-300"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={handleResetFilters}
                  className="h-9 shrink-0 rounded-xl text-xs font-bold text-neutral-500 hover:text-neutral-900"
                >
                  <RotateCcw className="mr-1 h-3.5 w-3.5" /> Đặt lại
                </Button>
              )}
            </div>

            <span className="text-xs font-semibold text-neutral-500">
              Hiển thị{" "}
              <strong className="text-neutral-900">{products.length}</strong> /{" "}
              {totalItems} sản phẩm
            </span>
          </form>
        </div>

        {isLoadingProducts ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:gap-6">
            <ProductCardSkeleton count={10} />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-neutral-200/80 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
              <Package className="h-8 w-8 text-neutral-400" />
            </div>
            <h3 className="text-base font-bold text-neutral-800">
              Không tìm thấy sản phẩm phù hợp
            </h3>
            <p className="mt-1 max-w-sm text-xs text-neutral-500">
              {activeTab === "sold"
                ? "Cửa hàng chưa có sản phẩm nào ở mục đã bán."
                : "Thử thay đổi từ khóa tìm kiếm hoặc đặt lại bộ lọc giá để xem thêm sản phẩm."}
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                onClick={handleResetFilters}
                className="mt-4 rounded-xl text-xs font-bold"
              >
                Xóa bộ lọc
              </Button>
            )}
          </div>
        ) : (
          <div
            style={{ contentVisibility: "auto" }}
            className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4 xl:grid-cols-5 2xl:gap-6"
          >
            {products.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={page <= 1 || isLoadingProducts}
              onClick={() => {
                setPage((p) => p - 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="h-10 w-10 rounded-xl bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="rounded-xl border border-neutral-200 bg-white px-4 py-2 text-xs font-bold text-neutral-700">
              Trang {page} / {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="icon"
              disabled={page >= totalPages || isLoadingProducts}
              onClick={() => {
                setPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="h-10 w-10 rounded-xl bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
