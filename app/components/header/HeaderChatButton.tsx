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
      className="relative flex h-10 w-10 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-900"
      title="Tin nhắn"
    >
      <MessageCircle size={20} strokeWidth={2.5} />
      {isAuthenticated && unreadTotal > 0 && (
        <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--primaryCus) px-1 text-[10px] font-black text-white shadow-sm">
          {unreadTotal > 99 ? "99+" : unreadTotal}
        </span>
      )}
    </Link>
  );
}
