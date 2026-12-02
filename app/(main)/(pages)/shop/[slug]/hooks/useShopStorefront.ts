"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

// shad
import { toast } from "@/components/ui/toast";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { openAuthModal } from "@/app/redux/slices/authSlice";
import {
  setActiveConversationId,
  upsertConversation,
} from "@/app/redux/slices/chatSlice";

// services & interfaces
import { chatService } from "@/app/services/chatService";
import {
  MappedShopProductsResult,
  shopService,
} from "@/app/services/shopService";
import {
  ShopProfileData,
  ShopProductsQuery,
} from "@/app/interfaces/shop.interfaces";
import { ProductItem } from "@/app/interfaces/products.interfaces";

export type ShopSortOption = NonNullable<ShopProductsQuery["sort"]>;

export const formatVndDigits = (rawDigits: string): string => {
  const cleaned = rawDigits.replace(/\D/g, "");
  if (!cleaned) return "";
  return Number(cleaned).toLocaleString("vi-VN");
};

export const parseVndDigits = (formatted: string): number | undefined => {
  const cleaned = formatted.replace(/\D/g, "");
  return cleaned ? Number(cleaned) : undefined;
};

export function useShopStorefront(
  initialData: ShopProfileData,
  initialProductsData: MappedShopProductsResult | null,
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const { shop, stats } = initialData;
  const isOwner = Boolean(
    (user?.id && user.id === shop.id) || initialData.isOwner,
  );

  const initialTab = searchParams.get("tab") === "sold" ? "sold" : "active";
  const initialSort =
    (searchParams.get("sort") as ShopSortOption | null) || "newest";
  const initialPage = Math.max(1, Number(searchParams.get("page")) || 1);
  const initialKeyword = searchParams.get("keyword") || "";
  const initialMin = searchParams.get("minPrice") || "";
  const initialMax = searchParams.get("maxPrice") || "";

  const [activeTab, setActiveTab] = React.useState<"active" | "sold">(
    initialTab,
  );
  const [sort, setSort] = React.useState<ShopSortOption>(initialSort);
  const [page, setPage] = React.useState<number>(initialPage);
  const [searchInput, setSearchInput] = React.useState<string>(initialKeyword);
  const [debouncedKeyword, setDebouncedKeyword] =
    React.useState<string>(initialKeyword);

  const [minPriceRaw, setMinPriceRaw] = React.useState<string>(
    initialMin.replace(/\D/g, ""),
  );
  const [maxPriceRaw, setMaxPriceRaw] = React.useState<string>(
    initialMax.replace(/\D/g, ""),
  );
  const [appliedPrice, setAppliedPrice] = React.useState<{
    min?: number;
    max?: number;
  }>({
    min: parseVndDigits(initialMin),
    max: parseVndDigits(initialMax),
  });

  const [products, setProducts] = React.useState<ProductItem[]>(
    initialProductsData?.products || [],
  );
  const [totalPages, setTotalPages] = React.useState<number>(
    initialProductsData?.pagination.totalPages || 1,
  );
  const [totalItems, setTotalItems] = React.useState<number>(
    initialProductsData?.pagination.totalItems || 0,
  );
  const [isLoadingProducts, setIsLoadingProducts] =
    React.useState<boolean>(!initialProductsData);
  const [isStartingChat, setIsStartingChat] = React.useState<boolean>(false);

  // Bỏ qua lần fetch đầu tiên nếu dữ liệu SSR đã khớp bộ lọc mặc định
  const isFirstRenderRef = React.useRef(Boolean(initialProductsData));

  // Debounce từ khóa tìm kiếm trong shop
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== debouncedKeyword) {
        setDebouncedKeyword(trimmed);
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput, debouncedKeyword]);

  // Đồng bộ tham số lọc lên URL (Shallow replace để không reload trang)
  React.useEffect(() => {
    const params = new URLSearchParams();
    if (activeTab !== "active") params.set("tab", activeTab);
    if (sort !== "newest") params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    if (debouncedKeyword) params.set("keyword", debouncedKeyword);
    if (appliedPrice.min !== undefined)
      params.set("minPrice", String(appliedPrice.min));
    if (appliedPrice.max !== undefined)
      params.set("maxPrice", String(appliedPrice.max));

    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    window.history.replaceState(null, "", targetUrl);
  }, [
    pathname,
    activeTab,
    sort,
    page,
    debouncedKeyword,
    appliedPrice.min,
    appliedPrice.max,
  ]);

  // Tải danh sách sản phẩm khi bộ lọc thay đổi
  React.useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    let isMounted = true;
    const fetchProducts = async () => {
      setIsLoadingProducts(true);
      try {
        const result = await shopService.getShopProducts(
          shop.slug,
          shop,
          stats.activeProducts,
          {
            tab: activeTab,
            page,
            limit: 20,
            sort,
            keyword: debouncedKeyword || undefined,
            minPrice: appliedPrice.min,
            maxPrice: appliedPrice.max,
          },
        );

        if (isMounted) {
          setProducts(result.products);
          setTotalPages(result.pagination.totalPages || 1);
          setTotalItems(result.pagination.totalItems || 0);
        }
      } catch (error: unknown) {
        if (isMounted) {
          const errMsg =
            error instanceof Error
              ? error.message
              : "Không thể tải danh sách sản phẩm của cửa hàng.";
          toast.add({ type: "error", description: errMsg });
        }
      } finally {
        if (isMounted) setIsLoadingProducts(false);
      }
    };

    fetchProducts();
    return () => {
      isMounted = false;
    };
  }, [
    shop,
    stats.activeProducts,
    activeTab,
    page,
    sort,
    debouncedKeyword,
    appliedPrice.min,
    appliedPrice.max,
  ]);

  const handleMinPriceChange = (inputVal: string) => {
    setMinPriceRaw(inputVal.replace(/\D/g, ""));
  };

  const handleMaxPriceChange = (inputVal: string) => {
    setMaxPriceRaw(inputVal.replace(/\D/g, ""));
  };

  const applyQuickPriceRange = (min?: number, max?: number) => {
    setMinPriceRaw(min !== undefined ? String(min) : "");
    setMaxPriceRaw(max !== undefined ? String(max) : "");
    setAppliedPrice({ min, max });
    setPage(1);
  };

  const handleApplyPriceFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const min = parseVndDigits(minPriceRaw);
    const max = parseVndDigits(maxPriceRaw);

    if (min !== undefined && max !== undefined && min > max) {
      toast.add({
        type: "error",
        description: "Giá tối thiểu không được lớn hơn giá tối đa.",
      });
      return;
    }

    setAppliedPrice({ min, max });
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedKeyword("");
    setMinPriceRaw("");
    setMaxPriceRaw("");
    setAppliedPrice({});
    setSort("newest");
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    debouncedKeyword ||
    appliedPrice.min !== undefined ||
    appliedPrice.max !== undefined ||
    sort !== "newest",
  );

  const handleShareShop = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    toast.add({
      type: "success",
      description: `Đã sao chép liên kết gian hàng ${shop.fullName} <3`,
    });
  };

  const handleChatNow = async () => {
    if (!isAuthenticated) {
      toast.add({
        type: "info",
        description: "Vui lòng đăng nhập để nhắn tin với cửa hàng nhé <3",
      });
      dispatch(openAuthModal("login"));
      return;
    }

    if (isOwner) return;

    setIsStartingChat(true);
    try {
      const res = await chatService.getOrCreateConversation(shop.id);
      if (res?.data) {
        dispatch(upsertConversation(res.data));
        dispatch(setActiveConversationId(res.data._id));
        router.push(`/messages?convId=${res.data._id}`);
      }
    } catch (error: unknown) {
      const errMsg =
        error instanceof Error
          ? error.message
          : "Không thể mở cuộc trò chuyện lúc này.";
      toast.add({ type: "error", description: errMsg });
    } finally {
      setIsStartingChat(false);
    }
  };

  return {
    shop,
    stats,
    isOwner,
    activeTab,
    setActiveTab: (tab: "active" | "sold") => {
      setActiveTab(tab);
      setPage(1);
    },
    sort,
    setSort: (nextSort: ShopSortOption) => {
      setSort(nextSort);
      setPage(1);
    },
    page,
    setPage,
    searchInput,
    setSearchInput,
    minPriceFormatted: formatVndDigits(minPriceRaw),
    maxPriceFormatted: formatVndDigits(maxPriceRaw),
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
  };
}
