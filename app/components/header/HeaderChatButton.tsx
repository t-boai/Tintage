"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { openAuthModal } from "@/app/redux/slices/authSlice";

export default function HeaderChatButton() {
  const dispatch = useAppDispatch();
  const { isAuthenticated } = useAppSelector((state) => state.auth);
  const unreadTotal = useAppSelector((state) => state.chat.unreadTotal);

  const handleChatClick = (e: React.MouseEvent) => {
    if (!isAuthenticated) {
      e.preventDefault();
      dispatch(openAuthModal("login"));
    }
  };

  return (
    <Link
      href="/messages"
      onClick={handleChatClick}
      className="relative hidden h-9 w-9 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-(--primaryCus) lg:flex"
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
