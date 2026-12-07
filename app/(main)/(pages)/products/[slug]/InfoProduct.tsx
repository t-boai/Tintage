"use client";

import * as React from "react";
import Image from "next/image";
import { ShieldCheck, Flame, Camera, ImageIcon } from "lucide-react";

// shad
import { Badge } from "@/components/ui/badge";

// interfaces
import { ProductItem } from "@/app/interfaces/products.interfaces";

// zoom
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

// helper
import { getSafeImageUrl } from "@/app/helper/get-safe-image-url.helper";

interface InfoProductProps {
  product: ProductItem;
}

type ImageSource = string | { url: string; publicId?: string };

export default function InfoProduct({ product }: InfoProductProps) {
  const images = React.useMemo(() => {
    if (product.images && product.images.length > 0) {
      const validImages = product.images.filter(
        (img) => getSafeImageUrl(img) !== "/placeholder-image.png",
      );
      if (validImages.length > 0) return validImages as ImageSource[];
    }
    return ["/placeholder-image.png"];
  }, [product.images]);

  const [activeImage, setActiveImage] = React.useState<ImageSource>(images[0]);
  const [prevImages, setPrevImages] = React.useState<ImageSource[]>(images);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);

  if (images !== prevImages) {
    setPrevImages(images);
    setActiveImage(images[0]);
  }

  const secondaryImages = images.filter(
    (img) => getSafeImageUrl(img) !== getSafeImageUrl(activeImage),
  );
  const polaroidsToShow = secondaryImages.slice(0, 2);

  const lightboxSlides = images
    .map((img) => getSafeImageUrl(img))
    .filter((src): src is string => src !== null)
    .map((src) => ({ src }));

  const activeIndex = Math.max(
    0,
    lightboxSlides.findIndex(
      (slide) => slide.src === getSafeImageUrl(activeImage),
    ),
  );

  return (
    <div className="space-y-4">
      <div className="group relative aspect-square w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 p-1.5 shadow-sm sm:rounded-3xl sm:p-2 lg:aspect-square">
        <div
          className="relative h-full w-full cursor-zoom-in overflow-hidden rounded-2xl bg-neutral-50 shadow-inner"
          onClick={() => setIsLightboxOpen(true)}
        >
          {getSafeImageUrl(activeImage) ? (
            <Image
              src={getSafeImageUrl(activeImage) as string}
              alt={product.name || "Sản phẩm"}
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 40vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              unoptimized
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-neutral-100">
              <ImageIcon className="h-10 w-10 text-neutral-300" />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-start justify-between gap-2 sm:inset-x-6 sm:top-6">
          <div className="flex flex-col gap-1.5 sm:gap-2">
            {product.isNew && (
              <Badge className="w-fit border-none bg-(--primaryCus) px-2 py-0.5 text-[10px] font-bold tracking-widest text-white uppercase shadow-md sm:px-3 sm:py-1 sm:text-xs">
                ★ MỚI
              </Badge>
            )}
            {product.condition && (
              <Badge className="w-fit border-none bg-neutral-900/80 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm backdrop-blur-md sm:px-2.5 sm:py-1">
                {product.condition}
              </Badge>
            )}
          </div>

          <div className="flex shrink-0 animate-pulse items-center gap-1 rounded-full border border-neutral-200 bg-white/95 px-2.5 py-1 shadow-md backdrop-blur-sm sm:gap-1.5 sm:px-3 sm:py-1.5">
            <Flame
              className="h-3.5 w-3.5 text-(--primaryCus) sm:h-4 sm:w-4"
              fill="currentColor"
            />
            <span className="text-[11px] font-bold whitespace-nowrap text-neutral-800 sm:text-xs">
              {product.viewsCount || 1} người đang xem
            </span>
          </div>
        </div>

        {polaroidsToShow.length > 0 && (
          <div className="absolute right-3.5 bottom-3.5 z-30 flex items-end gap-1 min-[380px]:right-5 min-[380px]:bottom-5 sm:right-8 sm:bottom-8">
            {polaroidsToShow.map((imgItem, idx) => {
              const safeUrl = getSafeImageUrl(imgItem);
              if (!safeUrl) return null;

              const rotateClass =
                idx === 0
                  ? "-rotate-6 origin-bottom-right"
                  : "rotate-6 origin-bottom-left";
              const zIndexClass = idx === 0 ? "z-10" : "z-20";

              return (
                <button
                  key={`${safeUrl}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveImage(imgItem);
                  }}
                  className={`group/polaroid relative flex w-15 cursor-pointer flex-col border border-neutral-200 bg-white p-1 shadow-xl shadow-black/20 transition-all duration-300 hover:z-50 hover:-translate-y-4 hover:scale-110 hover:rotate-0 min-[380px]:w-18 min-[380px]:p-1.5 sm:w-24 ${rotateClass} ${zIndexClass}`}
                >
                  <div className="relative aspect-square w-full overflow-hidden border border-neutral-100 bg-neutral-100">
                    <Image
                      src={safeUrl}
                      alt={`Chi tiết ${idx + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div className="flex w-full items-center justify-center gap-0.5 pt-1 text-neutral-500 min-[380px]:gap-1 min-[380px]:pt-1.5">
                    <Camera className="h-2.5 w-2.5 shrink-0" />
                    <span className="font-mono text-[8px] leading-none font-semibold tracking-tight whitespace-nowrap uppercase sm:text-[9px]">
                      Góc {idx + 1}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {images.length === 1 && (
          <div className="pointer-events-none absolute right-3.5 bottom-3.5 z-20 sm:right-6 sm:bottom-6">
            <div className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white/95 px-2.5 py-1.5 shadow-lg backdrop-blur-sm sm:gap-2 sm:rounded-2xl sm:px-3.5 sm:py-2">
              <ShieldCheck className="h-4 w-4 text-(--primaryCus) sm:h-5 sm:w-5" />
              <div className="text-left">
                <span className="block text-[9px] font-bold tracking-wider text-neutral-500 uppercase">
                  Chứng thực 100%
                </span>
                <span className="block text-[11px] font-black tracking-tight text-(--primaryCus) uppercase">
                  Vintage Authentic
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {lightboxSlides.length > 0 && (
        <Lightbox
          open={isLightboxOpen}
          close={() => setIsLightboxOpen(false)}
          index={activeIndex}
          slides={lightboxSlides}
          plugins={[Zoom]}
          carousel={{ finite: true }}
        />
      )}
    </div>
  );
}
