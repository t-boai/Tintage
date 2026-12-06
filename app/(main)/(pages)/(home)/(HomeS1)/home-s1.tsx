import * as React from "react";

// interface and config
import { SlideItem } from "@/app/interfaces/home.interfaces";
import { TRUST_BADGES } from "@/app/config/trustBadges.config";

// service
import { homeService } from "@/app/services/homeService";

// components
import HomeCarouselSkeleton from "@/app/components/skeleton/HomeCarouselSkeleton";
import HomeCarousel from "@/app/(main)/(pages)/(home)/(HomeS1)/home-carousel";

async function BannerData() {
  let slides: SlideItem[] = [];

  try {
    const data = await homeService.getSlides();
    if (Array.isArray(data) && data.length > 0) slides = data;
  } catch (error) {
    console.error("Home Banner-Lỗi fetch Api: ", error);
  }

  return <HomeCarousel slides={slides && slides.length > 0 ? slides : []} />;
}

export default async function HomeS1() {
  return (
    <div className="my-4 sm:my-6 md:my-8 lg:my-10">
      <React.Suspense fallback={<HomeCarouselSkeleton />}>
        <BannerData />
      </React.Suspense>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-3 sm:gap-4 md:mt-10 md:gap-6 lg:mt-12 lg:gap-10">
        {TRUST_BADGES.map((badge, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3.5 rounded-2xl border border-neutral-100 bg-white p-3.5 sm:flex-col sm:p-4 sm:text-center lg:flex-row lg:border-none lg:bg-transparent lg:p-0 lg:text-left"
          >
            <div
              className={`flex shrink-0 items-center justify-center rounded-xl p-2.5 sm:rounded-2xl sm:p-3 ${badge.bg}`}
            >
              {badge.icon}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-neutral-900 sm:text-base">
                {badge.title}
              </h3>
              <p className="mt-0.5 text-xs leading-relaxed text-neutral-500 sm:mt-1 lg:text-sm">
                {badge.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
