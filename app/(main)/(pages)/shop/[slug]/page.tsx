import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { constructMetadata } from "@/app/helper/metadata";
import { shopService } from "@/app/services/shopService";
import JsonLd from "@/app/components/seo/JsonLd";
import ShopContainer from "./ShopContainer";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<{
    tab?: string;
    sort?: string;
    page?: string;
    keyword?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const shopData = await shopService.getShopProfileServer(slug);

  if (!shopData) {
    return constructMetadata({ title: "Không tìm thấy cửa hàng | TINTAGE" });
  }

  const { shop, stats } = shopData;
  return constructMetadata({
    title: `${shop.fullName} - Gian hàng chính hãng | TINTAGE`,
    description: `Khám phá ${stats.activeProducts} sản phẩm thời trang tuyển chọn tại gian hàng ${shop.fullName} trên TINTAGE.`,
    image: shop.avatar || undefined,
  });
}

export default async function ShopStorefrontPage({
  params,
  searchParams,
}: PageProps) {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
  const shopData = await shopService.getShopProfileServer(slug);

  if (!shopData) notFound();

  const initialProductsData = await shopService.getShopProductsServer(
    slug,
    shopData.shop,
    shopData.stats.activeProducts,
    {
      tab: resolvedSearch.tab === "sold" ? "sold" : "active",
      page: Math.max(1, Number(resolvedSearch.page) || 1),
      limit: 20,
      sort:
        (resolvedSearch.sort as
          "newest" | "price_asc" | "price_desc" | "popular") || "newest",
      keyword: resolvedSearch.keyword || undefined,
      minPrice: resolvedSearch.minPrice
        ? Number(resolvedSearch.minPrice)
        : undefined,
      maxPrice: resolvedSearch.maxPrice
        ? Number(resolvedSearch.maxPrice)
        : undefined,
    },
  );

  const { shop } = shopData;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: shop.fullName,
    url: `${siteUrl}/shop/${shop.slug}`,
    ...(shop.avatar && { image: shop.avatar }),
    ...(shop.province && {
      address: {
        "@type": "PostalAddress",
        addressRegion: shop.province,
        addressCountry: "VN",
      },
    }),
    ...(shop.reviewCount > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: shop.sellerRating,
        reviewCount: shop.reviewCount,
      },
    }),
  };

  return (
    <>
      <JsonLd data={storeSchema} />
      <Suspense
        fallback={
          <div className="flex min-h-[70vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
          </div>
        }
      >
        <ShopContainer
          initialData={shopData}
          initialProductsData={initialProductsData}
        />
      </Suspense>
    </>
  );
}
