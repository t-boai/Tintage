"use client";

import * as React from "react";
import Image from "next/image";
import {
  MessageCircle,
  Loader2,
  BadgeCheck,
  ChevronLeft,
  ShoppingBag,
} from "lucide-react";

// shad
import { Button } from "@/components/ui/button";

// hooks
import { useChatWorkspace } from "./hooks/useChatWorkspace";

// com
import ChatSidebar from "@/app/(main)/(pages)/messages/ChatSidebar";
import MessageBubble from "@/app/(main)/(pages)/messages/MessageBubble";
import ChatComposer from "@/app/(main)/(pages)/messages/ChatComposer";

export default function MessagesContainer() {
  const {
    user,
    isAuthLoading,
    socket,
    isConnected,
    conversations,
    activeConversationId,
    activeConv,
    activePartner,
    activeMessages,
    isLoadingConvs,
    isLoadingMsgs,
    isLoadingMore,
    hasMoreOlder,
    productContext,
    initialDraft,
    typingByConv,
    isPartnerTyping,
    isPartnerOnline,
    isUploadingImage,
    activePendingImage,
    getPartner,
    handleSelectConversation,
    handleLoadOlderMessages,
    uploadImageFile,
    handleCancelPendingImage,
    dismissCurrentProductContext,
    handleSendMessage,
    handleRetryMessage,
  } = useChatWorkspace();

  const messagesContainerRef = React.useRef<HTMLDivElement>(null);

  const scrollMessagesToBottom = React.useCallback((smooth = true) => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  const handleImageLoaded = React.useCallback(() => {
    scrollMessagesToBottom(false);
  }, [scrollMessagesToBottom]);

  React.useEffect(() => {
    scrollMessagesToBottom(true);
  }, [activeMessages.length, activeConversationId, scrollMessagesToBottom]);

  if (isAuthLoading || !user) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-(--primaryCus)" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-80px)] bg-[#F8F9FA] py-6">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="grid h-[calc(100vh-130px)] min-h-140 grid-cols-1 overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-sm md:grid-cols-12">
          <ChatSidebar
            conversations={conversations}
            activeConversationId={activeConversationId}
            currentUserId={user.id}
            isConnected={isConnected}
            isLoading={isLoadingConvs}
            typingByConv={typingByConv}
            getPartner={getPartner}
            onSelectConversation={handleSelectConversation}
          />

          <div
            className={`h-full min-h-0 flex-col overflow-hidden bg-[#FAFAFA] md:col-span-8 ${!activeConversationId ? "hidden md:flex" : "flex"}`}
          >
            {activeConv && activePartner ? (
              <>
                <div className="flex shrink-0 items-center justify-between border-b border-neutral-100 bg-white px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectConversation(null)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 md:hidden"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="relative h-10 w-10 overflow-hidden rounded-full border border-neutral-200 bg-neutral-100">
                      {activePartner.avatar ? (
                        <Image
                          src={activePartner.avatar}
                          alt={activePartner.fullName}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <span className="flex h-full w-full items-center justify-center text-xs font-black text-neutral-600 uppercase">
                          {activePartner.fullName.charAt(0)}
                        </span>
                      )}
                      {isPartnerOnline && (
                        <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h2 className="text-sm font-black text-neutral-900">
                          {activePartner.fullName}
                        </h2>
                        {activePartner.isVerifiedSeller && (
                          <BadgeCheck className="h-4 w-4 text-blue-500" />
                        )}
                      </div>
                      <p className="text-[11px] font-medium">
                        {isPartnerTyping ? (
                          <span className="text-emerald-600 italic">
                            Đang soạn tin nhắn...
                          </span>
                        ) : isPartnerOnline ? (
                          <span className="text-emerald-600">
                            Đang hoạt động
                          </span>
                        ) : (
                          <span className="text-neutral-400">
                            {activePartner.shopLocation?.province ||
                              "Ngoại tuyến"}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  ref={messagesContainerRef}
                  className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5"
                >
                  {hasMoreOlder && (
                    <div className="flex justify-center pb-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isLoadingMore}
                        onClick={handleLoadOlderMessages}
                        className="h-8 rounded-full bg-white text-xs font-bold text-neutral-600"
                      >
                        {isLoadingMore ? (
                          <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                        ) : null}
                        Tải tin nhắn cũ hơn
                      </Button>
                    </div>
                  )}

                  {isLoadingMsgs ? (
                    <div className="flex h-full items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin text-(--primaryCus)" />
                    </div>
                  ) : activeMessages.length === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center text-center text-neutral-400">
                      <ShoppingBag className="mb-2 h-10 w-10 text-neutral-300" />
                      <p className="text-sm font-bold text-neutral-600">
                        Hãy gửi lời chào đầu tiên!
                      </p>
                      <p className="mt-1 text-xs">
                        Hỏi thêm về tình trạng, kích thước hoặc ảnh thật của sản
                        phẩm.
                      </p>
                    </div>
                  ) : (
                    activeMessages.map((msg) => (
                      <MessageBubble
                        key={msg._id}
                        message={msg}
                        isMine={msg.senderId === user.id}
                        onImageLoaded={handleImageLoaded}
                        onRetry={handleRetryMessage}
                      />
                    ))
                  )}
                </div>

                <ChatComposer
                  key={activeConv._id}
                  conversationId={activeConv._id}
                  initialDraft={initialDraft}
                  socket={socket}
                  isConnected={isConnected}
                  isUploadingImage={isUploadingImage}
                  pendingImage={activePendingImage}
                  productContext={productContext}
                  onSelectImageFile={uploadImageFile}
                  onCancelPendingImage={handleCancelPendingImage}
                  onDismissProductContext={dismissCurrentProductContext}
                  onSendMessage={handleSendMessage}
                />
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-center text-neutral-400">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100">
                  <MessageCircle className="h-8 w-8 text-neutral-400" />
                </div>
                <p className="text-base font-bold text-neutral-700">
                  Chọn một cuộc trò chuyện
                </p>
                <p className="mt-1 max-w-xs text-xs">
                  Chọn hội thoại ở danh sách bên trái để xem lịch sử tin nhắn và
                  trao đổi trực tiếp.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
