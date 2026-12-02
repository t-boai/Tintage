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
    <div className="min-h-screen bg-[#FAFAFA] py-6 text-neutral-900">
      <div className="container mx-auto space-y-6 px-4">
        {isOwner && (
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-5 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-amber-900">
              <Eye className="h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Bạn đang xem gian hàng của chính mình dưới góc nhìn khách hàng.
              </span>
            </div>
            <Link href="/user?tab=selling">
              <Button
                size="sm"
                className="rounded-xl bg-neutral-900 text-xs font-bold text-white hover:bg-neutral-800"
              >
                Quản lý gian hàng <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-neutral-100 bg-neutral-50 shadow-sm sm:h-24 sm:w-24">
                {shop.avatar ? (
                  <Image
                    src={shop.avatar}
                    alt={shop.fullName}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <Store className="h-10 w-10 text-neutral-400" />
                )}
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-xl font-black tracking-tight text-neutral-900 sm:text-2xl">
                    {shop.fullName}
                  </h1>
                  <BadgeCheck className="h-5 w-5 shrink-0 text-blue-500" />
                  {shop.sellerRole !== "individual" && (
                    <Badge className="border-none bg-(--primaryCus) px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                      {shop.sellerRole === "mall" ? "MALL" : "PRO"}
                    </Badge>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-neutral-500">
                  {shop.province && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                      {shop.province}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                    Tham gia {formatDate(shop.joinedAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={handleShareShop}
                className="h-11 rounded-xl border-neutral-200 px-4 text-sm font-bold text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50"
              >
                <Share2 className="mr-2 h-4 w-4" /> Chia sẻ
              </Button>

              {!isOwner && (
                <Button
                  type="button"
                  disabled={isStartingChat}
                  onClick={handleChatNow}
                  className="h-11 flex-1 rounded-xl bg-(--primaryCus) px-6 text-sm font-bold text-white shadow-sm hover:bg-(--primaryHov) sm:flex-initial"
                >
                  {isStartingChat ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <MessagesSquare className="mr-2 h-4 w-4" />
                  )}
                  Chat ngay
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-neutral-100 border-t border-neutral-100 bg-neutral-50/60 py-4 text-center">
            <div className="px-2">
              <span className="flex items-center justify-center gap-1 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                <Package className="h-3.5 w-3.5 text-(--primaryCus)" /> Đang bán
              </span>
              <p className="mt-1 text-lg font-black text-neutral-900">
                {stats.activeProducts}
              </p>
            </div>
            <div className="px-2">
              <span className="flex items-center justify-center gap-1 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Đã bán
              </span>
              <p className="mt-1 text-lg font-black text-neutral-900">
                {stats.soldProducts}
              </p>
            </div>
            <div className="px-2">
              <span className="flex items-center justify-center gap-1 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />{" "}
                Đánh giá
              </span>
              <p className="mt-1 text-lg font-black text-neutral-900">
                {shop.sellerRating.toFixed(1)}{" "}
                <span className="text-xs font-semibold text-neutral-400">
                  ({shop.reviewCount})
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-neutral-200/80 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-neutral-100 pb-4 lg:flex-row lg:items-center">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("active")}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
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
                className={`rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                  activeTab === "sold"
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                Đã bán ({stats.soldProducts})
              </button>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="absolute top-3 left-3.5 h-4 w-4 text-neutral-400" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm trong gian hàng..."
                  className="h-10 rounded-xl border-neutral-200 bg-neutral-50 pl-10 text-sm focus-visible:ring-(--primaryCus)"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSort(opt.value)}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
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
            className="mt-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-neutral-500">
                <SlidersHorizontal className="h-3.5 w-3.5" /> Khoảng giá:
              </span>

              <div className="relative w-32">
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

              <span className="text-neutral-400">-</span>

              <div className="relative w-32">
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
                className="h-9 rounded-xl border-neutral-300 text-xs font-bold hover:border-(--primaryCus) hover:text-(--primaryCus)"
              >
                Áp dụng
              </Button>

              <div className="hidden items-center gap-1.5 xl:flex">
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
                  className="h-9 rounded-xl text-xs font-bold text-neutral-500 hover:text-neutral-900"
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
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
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
            className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5"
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
