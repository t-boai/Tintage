import { http } from "@/lib/httpClient";

// interfaces & services
import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import { ProductItem } from "@/app/interfaces/products.interfaces";
import {
  PublicShopInfo,
  ShopProfileData,
  ShopProductRaw,
  ShopProductsQuery,
  ShopProductsResponse,
} from "@/app/interfaces/shop.interfaces";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface MappedShopProductsResult {
  products: ProductItem[];
  pagination: ShopProductsResponse["pagination"];
}

export const mapShopProductToProductItem = (
  raw: ShopProductRaw,
  shop: PublicShopInfo,
  activeProductsCount = 0,
): ProductItem => {
  const firstImg =
    raw.thumbnail ||
    (typeof raw.images?.[0] === "string"
      ? raw.images[0]
      : raw.images?.[0]?.url) ||
    "";

  const normalizedImages = (raw.images || []).map((img) =>
    typeof img === "string" ? img : img.url,
  );

  return {
    id: raw.id,
    brand: raw.brand || "Tintage",
    name: raw.name,
    price: raw.price,
    originalPrice: raw.originalPrice || 0,
    discount: raw.discount || 0,
    condition:
      typeof raw.condition === "number"
        ? `Độ mới ${raw.condition}%`
        : raw.condition || undefined,
    size: raw.size || undefined,
    isNew: false,
    isActive: true,
    image: firstImg,
    images: normalizedImages,
    description: "",
    slug: raw.slug,
    salesCount: 0,
    location: raw.location || shop.province,
    stock: raw.isSold ? 0 : raw.stock,
    material: "",
    viewsCount: 0,
    isLiked: false,
    likesCount: raw.likesCount || 0,
    categories: [],
    seller: {
      slug: shop.slug,
      fullName: shop.fullName,
      avatar: shop.avatar,
      isVerifiedSeller: true,
      sellerRole: shop.sellerRole,
      sellerRating: shop.sellerRating,
      reviewCount: shop.reviewCount,
      totalProducts: activeProductsCount,
      joinedAt: shop.joinedAt,
      joinedTime: "",
    },
    createdTime: "",
  };
};

const buildShopProductsSearchParams = (query: ShopProductsQuery): string => {
  const params = new URLSearchParams();
  if (query.tab) params.set("tab", query.tab);
  if (query.page) params.set("page", String(query.page));
  if (query.limit) params.set("limit", String(query.limit));
  if (query.sort) params.set("sort", query.sort);
  if (query.category) params.set("category", query.category);
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice));
  if (query.keyword?.trim()) params.set("keyword", query.keyword.trim());
  return params.toString();
};

export const shopService = {
  getShopProfileServer: async (
    slug: string,
  ): Promise<ShopProfileData | null> => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/shop/${encodeURIComponent(slug)}`,
        {
          next: { revalidate: 60 },
        },
      );
      if (!res.ok) return null;
      const json = (await res.json()) as ApiRes<ShopProfileData>;
      return json?.data || null;
    } catch {
      return null;
    }
  },

  getShopProductsServer: async (
    slug: string,
    shop: PublicShopInfo,
    activeProductsCount: number,
    query: ShopProductsQuery = { tab: "active", page: 1, limit: 20 },
  ): Promise<MappedShopProductsResult | null> => {
    try {
      const qs = buildShopProductsSearchParams(query);
      const res = await fetch(
        `${API_BASE_URL}/shop/${encodeURIComponent(slug)}/products?${qs}`,
        { next: { revalidate: 30 } },
      );
      if (!res.ok) return null;
      const json = (await res.json()) as ApiRes<ShopProductsResponse>;
      if (!json?.data) return null;

      return {
        products: json.data.products.map((item) =>
          mapShopProductToProductItem(item, shop, activeProductsCount),
        ),
        pagination: json.data.pagination,
      };
    } catch {
      return null;
    }
  },

  getShopProducts: async (
    slug: string,
    shop: PublicShopInfo,
    activeProductsCount: number,
    query: ShopProductsQuery,
  ): Promise<MappedShopProductsResult> => {
    const qs = buildShopProductsSearchParams(query);
    const res = await http.get<ApiRes<ShopProductsResponse>>(
      `/shop/${encodeURIComponent(slug)}/products?${qs}`,
      { skipAuthModal: true },
    );

    const rawList = res?.data?.products || [];
    return {
      products: rawList.map((item) =>
        mapShopProductToProductItem(item, shop, activeProductsCount),
      ),
      pagination: res?.data?.pagination || {
        page: query.page || 1,
        limit: query.limit || 20,
        totalItems: 0,
        totalPages: 1,
      },
    };
  },
};
