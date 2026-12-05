import Link from "next/link";

import { CategoriesItem } from "@/app/interfaces/home.interfaces";
import { homeService } from "@/app/services/homeService";
import HeaderMobileMenu from "@/app/components/header/HeaderMobileMenu";

export default async function HeaderMenu() {
  let categories: CategoriesItem[] = [];

  try {
    const data = await homeService.getCategories();
    if (Array.isArray(data) && data.length > 0) {
      categories = data.slice(0, 4);
    }
  } catch (error) {
    console.error("Lỗi fetch categories ở Header:", error);
  }

  if (!categories || categories.length === 0) return null;

  return (
    <>
      <HeaderMobileMenu categories={categories} />

      {categories.length > 0 && (
        <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1 2xl:gap-2">
          {categories.map((item) => {
            return (
              <Link
                href={`/search?category=${item.slug}`}
                key={item.slug}
                className="rounded-full px-2.5 py-2 text-xs font-bold whitespace-nowrap text-neutral-600 transition-all duration-200 hover:bg-neutral-100 hover:text-neutral-900 active:scale-95 lg:text-[13px] xl:px-3.5 xl:py-2.5 xl:text-sm 2xl:px-4"
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
