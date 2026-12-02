export interface PublicShopInfo {
  id: string;
  fullName: string;
  slug: string;
  avatar: string;
  sellerRole: "individual" | "pro" | "mall" | string;
  sellerRating: number;
  reviewCount: number;
  province: string;
  joinedAt: string;
}

export interface PublicShopStats {
  activeProducts: number;
  soldProducts: number;
}

export interface ShopProfileData {
  shop: PublicShopInfo;
  stats: PublicShopStats;
  isOwner: boolean;
}

export interface ShopProductRaw {
  id: string;
  name: string;
  slug: string;
  brand: string;
  price: number;
  originalPrice: number;
  discount: number;
  condition?: number | string | null;
  size: string;
  thumbnail: string;
  images: Array<{ url: string; publicId?: string } | string>;
  stock: number;
  isSold: boolean;
  likesCount: number;
  location: string;
  createdAt: string;
}

export interface ShopProductsQuery {
  tab?: "active" | "sold";
  page?: number;
  limit?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  keyword?: string;
}

export interface ShopProductsResponse {
  products: ShopProductRaw[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}
