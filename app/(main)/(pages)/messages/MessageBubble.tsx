"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, CheckCheck, AlertCircle, RotateCw } from "lucide-react";

// interface & helper
import { ChatMessage } from "@/app/interfaces/chat.interfaces";
import { formatPrice } from "@/app/helper/format-price";

interface MessageBubbleProps {
  message: ChatMessage;
  isMine: boolean;
  onImageLoaded: () => void;
  onRetry: (message: ChatMessage) => void;
}

const MessageBubble = React.memo(function MessageBubble({
  message,
  isMine,
  onImageLoaded,
  onRetry,
}: MessageBubbleProps) {
  const hasImage =
    message.messageType === "image" &&
    typeof message.mediaUrl === "string" &&
    message.mediaUrl.trim() !== "";

  return (
    <div className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}>
      {message.productRef && (
        <Link
          href={`/products/${message.productRef.slug}`}
          className="mb-1.5 flex w-full max-w-64 items-center gap-2.5 rounded-2xl border border-neutral-200 bg-white p-2 shadow-xs transition-colors hover:border-(--primaryCus) sm:gap-3 sm:p-2.5"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
            {typeof message.productRef.image === "string" &&
              message.productRef.image.trim() !== "" && (
                <Image
                  src={message.productRef.image}
                  alt={message.productRef.name}
                  fill
                  unoptimized
                  className="object-cover"
                />
              )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-neutral-900">
              {message.productRef.name}
            </p>
            <p className="mt-0.5 text-xs font-black text-(--primaryCus)">
              {formatPrice(message.productRef.price)}
            </p>
          </div>
        </Link>
      )}

      {hasImage && (
        <a
          href={message.mediaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mb-1 block overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xs transition-opacity hover:opacity-95"
        >
          <Image
            src={message.mediaUrl}
            alt="Hình ảnh đính kèm"
            width={260}
            height={260}
            unoptimized
            onLoad={onImageLoaded}
            className="max-h-56 w-auto max-w-[75vw] object-cover sm:max-h-60 sm:max-w-65"
          />
        </a>
      )}

      {message.content && (
        <div
          // Mobile (<640px): 85% chiều ngang cho dễ đọc; sm+: 75%; lg+: 70%
          className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed wrap-break-word whitespace-pre-wrap shadow-2xs sm:max-w-[75%] sm:px-4 sm:py-2.5 sm:text-sm lg:max-w-[70%] ${
            isMine
              ? "rounded-br-sm bg-(--primaryCus) text-white"
              : "rounded-bl-sm border border-neutral-200/70 bg-white text-neutral-800"
          }`}
        >
          {message.content}
        </div>
      )}

      {isMine && (
        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-neutral-400">
          {message.status === "sending" && <span>Đang gửi...</span>}
          {message.status === "failed" && (
            <button
              type="button"
              onClick={() => onRetry(message)}
              className="flex items-center gap-1 text-red-500 hover:underline"
            >
              <AlertCircle className="h-3 w-3" /> Lỗi gửi
              <span className="inline-flex items-center gap-0.5 font-bold text-neutral-700">
                <RotateCw className="h-2.5 w-2.5" /> Thử lại
              </span>
            </button>
          )}
          {message.status !== "sending" && message.status !== "failed" && (
            <>
              {message.isRead ? (
                <span className="flex items-center gap-0.5 text-emerald-600">
                  <CheckCheck className="h-3 w-3" /> Đã xem
                </span>
              ) : (
                <span className="flex items-center gap-0.5">
                  <Check className="h-3 w-3" /> Đã gửi
                </span>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
});

export default MessageBubble;
