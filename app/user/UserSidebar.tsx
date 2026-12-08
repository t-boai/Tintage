"use client";

import Image from "next/image";
import Link from "next/link";
import { Star, ChevronRight, BadgeCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { User } from "@/app/interfaces/user.interfaces";
import { USER_MENU_ITEMS } from "@/app/config/userMenuItems.config";

interface UserSidebarProps {
  user: User;
  currentTab: string;
}

export default function UserSidebar({ user, currentTab }: UserSidebarProps) {
  return (
    <div className="space-y-3 sm:space-y-4 lg:space-y-6">
      <div className="flex items-center gap-3.5 rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:gap-4 sm:rounded-3xl sm:p-5">
        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-neutral-50 shadow-sm sm:h-14 sm:w-14">
          <Image
            src={user.avatar || "/default-avatar.png"}
            alt={user.fullName}
            fill
            className="object-cover"
            unoptimized
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-sm font-black text-neutral-900 sm:text-base">
              {user.fullName}
            </h2>

            {user.isVerifiedSeller && (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-500" />
            )}
          </div>

          <div className="mt-1 flex items-center gap-2">
            <div className="flex items-center gap-0.5 text-[11px] text-neutral-400">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span>{user.sellerRating || "5.0"}</span>
            </div>

            {user.sellerRole !== "individual" && (
              <Badge className="inline-flex h-auto items-center justify-center rounded-md border-none bg-(--primaryCus) px-1.5 py-0.5 text-[9px] leading-none font-extrabold tracking-wider text-white uppercase">
                {user.sellerRole === "mall" ? "MALL" : "PRO"}
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm sm:rounded-3xl">
        <div className="flex flex-row gap-1 overflow-x-auto p-1.5 [-ms-overflow-style:none] lg:flex-col lg:gap-0 lg:p-0 lg:py-3 [&::-webkit-scrollbar]:hidden">
          {USER_MENU_ITEMS.map((item) => {
            const isActive = currentTab === item.id;
            const Icon = item.icon;

            return (
              <Link
                key={item.id}
                href={`/user?tab=${item.id}`}
                className={`group relative flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 transition-all lg:rounded-none lg:px-6 lg:py-3.5 ${
                  isActive
                    ? "bg-red-50/70 lg:bg-red-50/50"
                    : "hover:bg-neutral-50"
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-0 hidden h-full w-1 rounded-r-full bg-(--primaryCus) lg:block" />
                )}

                <div className="flex items-center gap-2 lg:gap-3">
                  <Icon
                    size={17}
                    className={`shrink-0 ${
                      isActive
                        ? "text-(--primaryCus)"
                        : "text-neutral-400 group-hover:text-neutral-600"
                    }`}
                  />
                  <span
                    className={`text-xs font-bold whitespace-nowrap lg:text-sm ${isActive ? "text-(--primaryCus)" : "text-neutral-600 group-hover:text-neutral-900"}`}
                  >
                    {item.label}
                  </span>
                </div>

                {isActive && (
                  <ChevronRight
                    size={16}
                    className="hidden text-(--primaryCus) lg:block"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
