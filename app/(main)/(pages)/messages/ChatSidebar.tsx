"use client";

import * as React from "react";
import Image from "next/image";
import { Search, MessageCircle, Loader2, BadgeCheck } from "lucide-react";

// shad
import { Input } from "@/components/ui/input";

// interfaces
import {
  ChatConversation,
  ChatUserSummary,
} from "@/app/interfaces/chat.interfaces";

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  currentUserId: string;
  isConnected: boolean;
  isLoading: boolean;
  typingByConv: Record<string, boolean>;
  getPartner: (conv: ChatConversation) => ChatUserSummary;
  onSelectConversation: (convId: string) => void;
}

const ChatSidebar = React.memo(function ChatSidebar({
  conversations,
  activeConversationId,
  currentUserId,
  isConnected,
  isLoading,
  typingByConv,
  getPartner,
  onSelectConversation,
}: ChatSidebarProps) {
  const [searchTerm, setSearchTerm] = React.useState("");

  const filteredConversations = React.useMemo(() => {
    if (!searchTerm.trim()) return conversations;
    const keyword = searchTerm.toLowerCase();
    return conversations.filter((conv) =>
      getPartner(conv).fullName.toLowerCase().includes(keyword),
    );
  }, [conversations, searchTerm, getPartner]);

  return (
    <div
      className={`h-full min-h-0 flex-col overflow-hidden border-r border-neutral-100 md:col-span-5 lg:col-span-4 ${activeConversationId ? "hidden md:flex" : "flex"}`}
    >
      <div className="shrink-0 border-b border-neutral-100 p-3.5 sm:p-4 lg:p-5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-lg font-black text-neutral-900 sm:text-xl">
            Tin nhắn
          </h1>
          <span
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-bold sm:px-2.5 sm:text-[11px] ${isConnected ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
          >
            <span
              className={`h-2 w-2 rounded-full ${isConnected ? "bg-emerald-500" : "animate-pulse bg-amber-500"}`}
            />
            {isConnected ? "Trực tuyến" : "Đang kết nối..."}
          </span>
        </div>

        <div className="relative mt-3 sm:mt-4">
          <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-neutral-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm shop hoặc khách..."
            className="h-9.5 rounded-xl border-neutral-200 bg-neutral-50 pl-10 text-sm focus-visible:ring-(--primaryCus) sm:h-10"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 divide-y divide-neutral-50 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-neutral-400" />
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <MessageCircle className="mb-3 h-10 w-10 text-neutral-300" />
            <p className="text-sm font-bold text-neutral-700">
              Chưa có cuộc trò chuyện nào
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              Bấm &quot;Chat với Shop&quot; tại trang sản phẩm để bắt đầu trao
              đổi.
            </p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const partner = getPartner(conv);
            const unread =
              conv.buyerId._id === currentUserId
                ? conv.unreadCountBuyer
                : conv.unreadCountShop;
            const isActive = conv._id === activeConversationId;
            const isTyping = Boolean(typingByConv[conv._id]);

            return (
              <button
                key={conv._id}
                type="button"
                onClick={() => onSelectConversation(conv._id)}
                className={`flex w-full items-center gap-3 px-3.5 py-3 text-left transition-colors sm:gap-3.5 sm:px-5 sm:py-4 ${isActive ? "bg-red-50/60" : "hover:bg-neutral-50"}`}
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100 sm:h-12 sm:w-12">
                  {partner.avatar ? (
                    <Image
                      src={partner.avatar}
                      alt={partner.fullName}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-sm font-black text-neutral-600 uppercase">
                      {partner.fullName.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 truncate">
                      <span className="truncate text-sm font-bold text-neutral-900">
                        {partner.fullName}
                      </span>
                      {partner.isVerifiedSeller && (
                        <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-blue-500" />
                      )}
                    </div>
                    {unread > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-(--primaryCus) px-1.5 text-[10px] font-black text-white">
                        {unread}
                      </span>
                    )}
                  </div>
                  <p
                    className={`mt-1 truncate text-xs ${
                      isTyping
                        ? "font-semibold text-emerald-600 italic"
                        : unread > 0
                          ? "font-bold text-neutral-900"
                          : "text-neutral-500"
                    }`}
                  >
                    {isTyping
                      ? "Đang soạn tin nhắn..."
                      : conv.lastMessage || "Bắt đầu cuộc trò chuyện..."}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
});

export default ChatSidebar;
