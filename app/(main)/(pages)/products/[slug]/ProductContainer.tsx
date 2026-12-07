import * as React from "react";
import dynamic from "next/dynamic";
import { Sparkles, StarOff } from "lucide-react";

// components
import BreadCrumbs, {
  BreadcrumbItem,
} from "@/app/(main)/(pages)/products/[slug]/BreadCrumbs";
import PurchaseProduct from "@/app/(main)/(pages)/products/[slug]/PurchaseProduct";
import InfoProduct from "@/app/(main)/(pages)/products/[slug]/InfoProduct";

// interfaces
import { ProductItem } from "@/app/interfaces/products.interfaces";
import ProductCardSkeleton from "@/app/components/skeleton/ProductCardSkeleton";

const MightLike = dynamic(
  () => import("@/app/components/mightLike/MightLike"),
  {
    ssr: true,
  },
);

interface ProductContainerProps {
  product: ProductItem;
}

export default function ProductContainer({ product }: ProductContainerProps) {
  const breadcrumbData: BreadcrumbItem[] = [{ label: "TRANG CHỦ", href: "/" }];
  const isSuspended = product.isActive === false;

  if (product.categories && product.categories.length > 0) {
    product.categories.forEach((cat) => {
      breadcrumbData.push({
        label: cat.name.toUpperCase(),
        href: `/collections/${cat.slug}`,
      });
    });
  }

  breadcrumbData.push({
    label: product.name.toUpperCase(),
    href: "#",
  });

  const lastCategoryId =
    product.categories && product.categories.length > 0
      ? product.categories[product.categories.length - 1].id
      : undefined;

  return (
    <div className="min-h-fit bg-[#FAFAFA] py-4 text-neutral-900 sm:py-6 lg:py-8">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 2xl:max-w-345">
        <BreadCrumbs items={breadcrumbData} />

        {isSuspended && (
          <div className="mb-4 flex animate-pulse items-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-3.5 shadow-sm sm:mb-6 sm:p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
              <StarOff size={20} />
            </div>
            <div>
              <h3 className="font-bold text-red-700">
                Sản phẩm tạm ngưng kinh doanh
              </h3>
              <p className="text-sm text-red-600/80">
                Người bán đã ẩn hoặc ngừng cung cấp sản phẩm này. Vui lòng tham
                khảo các sản phẩm khác bên dưới.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start xl:gap-8">
          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <InfoProduct product={product} />
          </div>

          <div className="lg:col-span-6">
            <div
              className={`relative ${isSuspended ? "pointer-events-none opacity-50 grayscale select-none" : ""}`}
            >
              {isSuspended && (
                <div className="absolute inset-0 z-10 rounded-3xl bg-white/20 backdrop-blur-[1px]" />
              )}
              <PurchaseProduct product={product} />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 2xl:max-w-345">
        <React.Suspense
          fallback={
            <div className="mt-10 border-t-4 border-neutral-100 pt-8 sm:mt-16 sm:pt-10">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 animate-pulse items-center justify-center rounded-xl bg-neutral-200 sm:h-12 sm:w-12">
                  <Sparkles className="h-5 w-5 text-neutral-400 sm:h-6 sm:w-6" />
                </div>
                <div className="space-y-2">
                  <div className="h-5 w-40 animate-pulse rounded-md bg-neutral-200 sm:h-6 sm:w-48" />
                  <div className="h-3 w-52 animate-pulse rounded-md bg-neutral-200 sm:w-64" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
                <ProductCardSkeleton count={5} />
              </div>
            </div>
          }
        >
          <MightLike
            currentProductId={product.id}
            categoryId={lastCategoryId}
          />
        </React.Suspense>
      </div>
    </div>
  );
}
