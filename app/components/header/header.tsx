import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/logo-Tintage.png";

// Components
import HeaderMenu from "@/app/components/header/headerMenu";
import HeaderIcons from "@/app/components/header/headerIcon";
import HeaderLogin from "@/app/components/header/headerLogin";
import HeaderSearch from "@/app/components/header/HeaderSearch";
import HeaderChatButton from "@/app/components/header/HeaderChatButton";
import { Suspense } from "react";

export default function Header() {
  return (
    <header className="sticky top-0 left-0 z-50 w-full transform-gpu border-b border-neutral-200/80 bg-white/85 backdrop-blur-lg">
      <div className="container mx-auto flex h-15 items-center justify-between gap-2 px-3 sm:h-18 sm:gap-4 sm:px-4 sm:py-12 lg:h-20 lg:gap-6 lg:px-6 lg:py-9">
        <div className="flex items-center gap-1.5 sm:gap-3 lg:gap-5 xl:gap-8">
          <div className="lg:hidden">
            <HeaderMenu />
          </div>

          <Link
            href="/"
            className="shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95"
          >
            <Image
              src={Logo}
              alt="Tintage Logo"
              priority
              className="w-auto object-contain min-[380px]:h-7.5 sm:h-15 md:h-13 lg:h-15 xl:h-11"
            />
          </Link>

          <div className="hidden lg:block">
            <HeaderMenu />
          </div>
        </div>

        <div className="flex flex-1 justify-center">
          <Suspense
            fallback={
              <div className="h-10 w-full max-w-md rounded-full bg-neutral-100" />
            }
          >
            <HeaderSearch />
          </Suspense>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2.5 lg:gap-4">
          <HeaderChatButton />

          <HeaderIcons />

          <div className="mx-0.5 hidden h-6 w-0.5 rounded-full bg-neutral-200 md:block lg:mx-1" />

          <div className="hidden md:flex">
            <HeaderLogin />
          </div>
        </div>
      </div>
    </header>
  );
}
