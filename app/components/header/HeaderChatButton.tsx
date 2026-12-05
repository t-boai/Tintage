"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useAppSelector } from "@/app/redux/hook";

export default function HeaderChatButton() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const unreadTotal = useAppSelector((state) => state.chat.unreadTotal);

  return (
    <Link
      href="/messages"
      className="relative hidden h-8 w-8 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-(--primaryCus) sm:h-9 sm:w-9 lg:flex"
      title="Tin nhắn"
    >
      <MessageCircle className="h-5 w-5 lg:h-7 lg:w-7 xl:h-6 xl:w-6" />

      {isAuthenticated && unreadTotal > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--primaryCus) px-1 text-[10px] font-black text-white shadow-sm">
          {unreadTotal > 99 ? "99+" : unreadTotal}
        </span>
      )}
    </Link>
  );
}
