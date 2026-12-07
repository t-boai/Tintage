"use client";

import * as React from "react";
import Image from "next/image";
import { Send, Loader2, X, ImagePlus } from "lucide-react";

// socket
import { Socket } from "socket.io-client";

// shad
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// redux
import { useAppDispatch } from "@/app/redux/hook";
import { setConversationDraft } from "@/app/redux/slices/chatSlice";
import { ChatProductRef } from "@/app/interfaces/chat.interfaces";

// interface & helper
import { formatPrice } from "@/app/helper/format-price";

// hooks v
import { PendingChatImage } from "@/app/(main)/(pages)/messages/hooks/useChatWorkspace";

const QUICK_REPLIES = [
  "Món này còn hàng không shop?",
  "Cho mình xin số đo chi tiết nhé!",
  "Tình trạng thực tế có lỗi gì không ạ?",
];

interface ChatComposerProps {
  conversationId: string;
  initialDraft: string;
  socket: Socket | null;
  isConnected: boolean;
  isUploadingImage: boolean;
  pendingImage: PendingChatImage | null;
  productContext: ChatProductRef | null;
  onSelectImageFile: (file: File) => void;
  onCancelPendingImage: () => void;
  onDismissProductContext: () => void;
  onSendMessage: (text: string, isQuickReply?: boolean) => boolean;
}

export default function ChatComposer({
  conversationId,
  initialDraft,
  socket,
  isConnected,
  isUploadingImage,
  pendingImage,
  productContext,
  onSelectImageFile,
  onCancelPendingImage,
  onDismissProductContext,
  onSendMessage,
}: ChatComposerProps) {
  const dispatch = useAppDispatch();
  const [inputText, setInputText] = React.useState(initialDraft);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const typingTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const isTypingSentRef = React.useRef(false);

  const handleInputChange = (val: string) => {
    setInputText(val);
    dispatch(setConversationDraft({ conversationId, draft: val }));

    if (!socket || !isConnected) return;

    if (val.trim().length > 0 && !isTypingSentRef.current) {
      isTypingSentRef.current = true;
      socket.emit("typing", { conversationId, isTyping: true });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingSentRef.current) {
        isTypingSentRef.current = false;
        socket.emit("typing", { conversationId, isTyping: false });
      }
    }, 1500);
  };

  // Dán ảnh trực tiếp từ Clipboard
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          onSelectImageFile(file);
          break;
        }
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sent = onSendMessage(inputText, false);
    if (sent) {
      setInputText("");
      isTypingSentRef.current = false;
    }
  };

  const canSubmit =
    Boolean(inputText.trim() || pendingImage) &&
    isConnected &&
    !isUploadingImage;

  return (
    <>
      {productContext && (
        <div className="shrink-0 border-t border-neutral-100 bg-red-50/40 px-3 py-2 sm:px-5 sm:py-2.5">
          <div className="flex items-center justify-between gap-2.5 rounded-xl border border-red-100 bg-white p-2 sm:gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                {typeof productContext.image === "string" &&
                  productContext.image.trim() !== "" && (
                    <Image
                      src={productContext.image}
                      alt={productContext.name}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  )}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                  Đang hỏi về sản phẩm
                </span>
                <p className="truncate text-xs font-bold text-neutral-900">
                  {productContext.name}
                </p>
                <p className="text-xs font-black text-(--primaryCus)">
                  {formatPrice(productContext.price)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissProductContext}
              className="rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 flex flex-nowrap gap-1.5 overflow-x-auto pb-0.5 sm:flex-wrap sm:overflow-visible sm:pb-0">
            {QUICK_REPLIES.map((qr) => (
              <button
                key={qr}
                type="button"
                onClick={() => onSendMessage(qr, true)}
                className="shrink-0 rounded-full border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-neutral-700 transition-colors hover:border-(--primaryCus) hover:text-(--primaryCus) sm:px-3"
              >
                {qr}
              </button>
            ))}
          </div>
        </div>
      )}

      {(isUploadingImage || pendingImage) && (
        <div className="shrink-0 border-t border-neutral-100 bg-white px-5 pt-3 pb-1">
          {isUploadingImage ? (
            <div className="inline-flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2 text-xs font-semibold text-neutral-600">
              <Loader2 className="h-4 w-4 animate-spin text-(--primaryCus)" />
              Đang tải ảnh lên...
            </div>
          ) : (
            pendingImage && (
              <div className="relative inline-block">
                <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-100 shadow-xs">
                  <Image
                    src={pendingImage.url}
                    alt="Ảnh xem trước"
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
                <button
                  type="button"
                  onClick={onCancelPendingImage}
                  title="Xóa ảnh"
                  className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm transition-colors hover:bg-red-600"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          )}
        </div>
      )}

      <form
        onSubmit={handleFormSubmit}
        className="pb-safe flex shrink-0 items-center gap-1.5 border-t border-neutral-100 bg-white p-2.5 sm:gap-2.5 sm:p-3.5"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (fileInputRef.current) fileInputRef.current.value = "";
            if (file) onSelectImageFile(file);
          }}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={isUploadingImage || !isConnected}
          onClick={() => fileInputRef.current?.click()}
          title="Gửi hình ảnh (hoặc dán Ctrl+V)"
          className="h-10 w-10 shrink-0 rounded-xl border-neutral-200 text-neutral-600 hover:border-(--primaryCus) hover:bg-red-50/40 hover:text-(--primaryCus) sm:h-11 sm:w-11"
        >
          <ImagePlus className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
        </Button>

        <Input
          value={inputText}
          onChange={(e) => handleInputChange(e.target.value)}
          onPaste={handlePaste}
          placeholder="Nhập tin nhắn..."
          maxLength={2000}
          className="h-10 flex-1 rounded-xl border-neutral-200 bg-neutral-50 px-3 text-sm focus-visible:ring-(--primaryCus) sm:h-11 sm:px-4"
        />
        <Button
          type="submit"
          disabled={!canSubmit}
          aria-label="Gửi tin nhắn"
          className="h-10 shrink-0 rounded-xl bg-(--primaryCus) px-3.5 font-bold text-white hover:bg-(--primaryCus)/90 disabled:opacity-50 sm:h-11 sm:px-5"
        >
          <Send className="h-4 w-4" />
        </Button>
      </form>
    </>
  );
}
