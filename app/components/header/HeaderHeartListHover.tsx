"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

// Shadcn
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";

// Redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { toggleItem } from "@/app/redux/slices/heartListSlice";

// service
import { heartService } from "@/app/services/heartService";

// interface
import { ProductItem } from "@/app/interfaces/products.interfaces";

// helper
import { formatPrice } from "@/app/helper/format-price";
import { getSafeImageUrl } from "@/app/helper/get-safe-image-url.helper";

// component
import HeaderHeartListItemSkeleton from "@/app/components/skeleton/HeaderHeartListItemSkeleton";
import { openAuthModal } from "@/app/redux/slices/authSlice";

// hooks
import useCart from "@/app/hooks/useCart";

interface heartlistItem {
  heartId?: string;
  likedAt?: string;
  product: ProductItem;
}

interface Props {
  count: number;
}

export default function HeaderHeartListHover({ count }: Props) {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  const cartItemMap = useAppSelector((state) => state.cart.cartItemMap || {});

  const { handleAddToCart, isAdding } = useCart();

  const [items, setItems] = React.useState<heartlistItem[]>([]);
  const [page, setPage] = React.useState(1);
  const [hasMore, setHasMore] = React.useState(true);

  const [isInitialLoading, setIsInitialLoading] = React.useState(false);
  const [isFetchingMore, setIsFetchingMore] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  const observerTarget = React.useRef<HTMLDivElement>(null);

  // Biến lưu vết (CACHE TRACKING)
  const prevCountRef = React.useRef(-1);

  const fetchHeartlist = React.useCallback(async (targetPage: number) => {
    try {
      if (targetPage === 1) setIsInitialLoading(true);
      else setIsFetchingMore(true);

      const data = (await heartService.getMyWishlist(
        targetPage,
        10,
      )) as unknown as heartlistItem[];

      if (data.length < 10) setHasMore(false);

      setItems((prev) => (targetPage === 1 ? data : [...prev, ...data]));
      setPage(targetPage);
    } catch (error) {
      const isSessionExpired =
        error instanceof Error && error.message === "Session expired";
      if (!isSessionExpired) {
        console.error("Lỗi tải Wishlist", error);
      }
    } finally {
      setIsInitialLoading(false);
      setIsFetchingMore(false);
    }
  }, []);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open && isAuthenticated) {
      if (items.length === 0 || count !== prevCountRef.current) {
        setPage(1);
        setHasMore(true);
        fetchHeartlist(1);
        prevCountRef.current = count;
      }
    }
  };

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !isFetchingMore &&
          !isInitialLoading &&
          items.length > 0
        ) {
          fetchHeartlist(page + 1);
        }
      },
      { threshold: 0.1 },
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) observer.observe(currentTarget);

    return () => {
      if (currentTarget) observer.unobserve(currentTarget);
    };
  }, [
    hasMore,
    isFetchingMore,
    isInitialLoading,
    items.length,
    page,
    fetchHeartlist,
  ]);

  const handleRemoveHeart = async (e: React.MouseEvent, productId: string) => {
    e.preventDefault();
    e.stopPropagation();

    setItems((prev) => prev.filter((item) => item.product?.id !== productId));
    dispatch(toggleItem({ id: productId, isLiked: false }));

    prevCountRef.current = count - 1;

    toast.add({
      type: "success",
      description: "Đã xóa khỏi danh sách yêu thích",
    });

    try {
      await heartService.toggleHeart(productId, false);
    } catch (error) {
      console.error("Lỗi đồng bộ máy chủ <3", error);
      toast.add({ type: "error", description: "Lỗi đồng bộ máy chủ <3" });
    }
  };

  const handleIconClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      dispatch(openAuthModal("login"));
      return;
    }
    handleOpenChange(!isOpen);
  };

  return (
    <HoverCard open={isOpen} onOpenChange={handleOpenChange}>
      <HoverCardTrigger
        onClick={handleIconClick}
        className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-(--primaryCus) sm:h-9 sm:w-9"
      >
        <Heart className="h-8 w-8 sm:h-9 sm:w-9 lg:h-7 lg:w-7 xl:h-6 xl:w-6" />
        {count > 0 && (
          <Badge className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border-none bg-(--primaryCus) p-0 text-[10px] text-white shadow-sm">
            {count > 99 ? "99+" : count}
          </Badge>
        )}
      </HoverCardTrigger>

      <HoverCardContent
        align="end"
        className="data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 w-[calc(100vw-24px)] max-w-96 overflow-hidden p-0 shadow-2xl duration-200 sm:w-96"
      >
        {!isAuthenticated ? (
          <div className="flex flex-col items-center justify-center bg-white px-6 py-10 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
              <Heart className="h-7 w-7 text-(--primaryCus)" />
            </div>
            <h4 className="mb-2 text-base font-bold text-neutral-900">
              Đăng nhập để xem mục yêu thích
            </h4>
            <p className="mb-6 text-sm text-neutral-500">
              Lưu lại các sản phẩm bạn ưng ý và nhận thông báo khi có ưu đãi
              giảm giá.
            </p>
            <Button
              onClick={() => dispatch(openAuthModal("login"))}
              className="w-full bg-(--primaryCus) font-semibold text-white hover:bg-(--primaryCus)/90"
            >
              Đăng nhập ngay
            </Button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between border-b bg-white px-4 py-3">
              <span className="font-semibold text-neutral-900">
                Sản phẩm yêu thích ({count})
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-xs font-medium text-neutral-400 hover:text-neutral-700 sm:hidden"
              >
                Đóng
              </button>
            </div>

            <ScrollArea className="max-h-95 w-full">
              {isInitialLoading ? (
                <HeaderHeartListItemSkeleton count={3} />
              ) : items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-neutral-400">
                  <Heart className="mb-2 h-8 w-8 opacity-20" />
                  <p className="text-xs">Chưa có sản phẩm yêu thích</p>
                </div>
              ) : (
                <div className="flex flex-col">
                  {items.map((item, index) => {
                    const productData = item.product;
                    if (!productData) return null;

                    const id = productData.id || `fallback-${index}`;
                    const name = productData.name || "Sản phẩm Tintage";
                    const price = productData.price || 0;
                    const isOutOfStock = (productData.stock ?? 0) <= 0;
                    const slug = productData.slug || "#";
                    const isInCart = !!cartItemMap[id];

                    const safeImageSrc = getSafeImageUrl(productData.image);

                    return (
                      <Link
                        key={id}
                        href={`/products/${slug}`}
                        className="flex gap-3 border-b border-neutral-100 p-3 transition-colors hover:bg-neutral-50/80"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          <Image
                            src={safeImageSrc}
                            alt={name}
                            fill
                            sizes="56px"
                            className={`object-cover ${isOutOfStock ? "opacity-50 grayscale" : ""}`}
                            unoptimized
                          />
                          {isOutOfStock && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                              <span className="text-[8px] font-bold text-white">
                                Hết hàng
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between py-0.5">
                          <h4 className="line-clamp-1 text-xs font-medium text-neutral-800">
                            {name}
                          </h4>
                          <div className="flex items-end justify-between">
                            <span className="text-xs font-bold text-(--primaryCus)">
                              {price > 0 ? formatPrice(price) : "Liên hệ"}
                            </span>

                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                onClick={(e) => handleRemoveHeart(e, id)}
                                className="h-7 w-7 cursor-pointer text-neutral-400 transition-colors duration-200 hover:bg-red-50 hover:text-red-500"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>

                              {!isOutOfStock && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon"
                                  disabled={isAdding && !isInCart}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();

                                    if (isInCart) {
                                      toast.add({
                                        type: "info",
                                        description:
                                          "Sản phẩm đã có trong giỏ hàng <3",
                                      });
                                      return;
                                    }

                                    handleAddToCart({ id, price }, () =>
                                      dispatch(openAuthModal("login")),
                                    );
                                  }}
                                  className={`h-7 w-7 cursor-pointer border-(--primaryCus) transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isInCart
                                      ? "bg-(--primaryCus) text-white hover:bg-(--primaryCus)/90"
                                      : "text-(--primaryCus) hover:bg-(--primaryCus) hover:text-white"
                                  }`}
                                >
                                  <ShoppingBag
                                    className={`h-3.5 w-3.5 transition-colors ${
                                      isInCart ? "fill-white/30 text-white" : ""
                                    }`}
                                  />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}

                  {hasMore && (
                    <div
                      ref={observerTarget}
                      className="flex h-10 items-center justify-center"
                    >
                      {isFetchingMore && (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-(--primaryCus) border-t-transparent" />
                      )}
                    </div>
                  )}
                </div>
              )}
            </ScrollArea>
          </>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}
