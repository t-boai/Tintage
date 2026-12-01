"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

// shad
import { toast } from "@/components/ui/toast";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import { openAuthModal } from "@/app/redux/slices/authSlice";
import {
  setConversations,
  setActiveConversationId,
  setConversationMessages,
  setConversationProductContext,
  setConversationDraft,
  setUserOnlineStatus,
  addOptimisticMessage,
  confirmSentMessage,
  markOptimisticFailed,
  markOptimisticRetrying,
  markConversationAsReadLocal,
} from "@/app/redux/slices/chatSlice";

// socket
import { useSocket } from "@/app/providers/SocketProvider";

// services & interfaces
import { chatService } from "@/app/services/chatService";
import {
  ChatConversation,
  ChatMessage,
  ChatProductRef,
} from "@/app/interfaces/chat.interfaces";

const MAX_CHAT_IMAGE_SIZE = 5 * 1024 * 1024;

export interface PendingChatImage {
  conversationId: string;
  url: string;
  publicId: string;
}

interface CloudinaryErrorResponse {
  error?: { message?: string };
}

const generateClientUuid = (): string => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export function useChatWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { socket } = useSocket();

  const { user, isLoading: isAuthLoading } = useAppSelector(
    (state) => state.auth,
  );
  const {
    conversations,
    messagesByConv,
    productContextByConv,
    draftsByConv,
    typingByConv,
    onlineByUserId,
    activeConversationId,
    isConnected,
  } = useAppSelector((state) => state.chat);

  const [isLoadingConvs, setIsLoadingConvs] = React.useState(true);
  const [loadedMsgConvs, setLoadedMsgConvs] = React.useState<
    Record<string, boolean>
  >({});
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [dismissedProductCtx, setDismissedProductCtx] = React.useState<
    Record<string, boolean>
  >({});

  const [isUploadingImage, setIsUploadingImage] = React.useState(false);
  const [pendingImage, setPendingImage] =
    React.useState<PendingChatImage | null>(null);

  const [cursorByConv, setCursorByConv] = React.useState<
    Record<string, string | null>
  >({});
  const [hasMoreByConv, setHasMoreByConv] = React.useState<
    Record<string, boolean>
  >({});

  const queryConvId = searchParams.get("convId");

  React.useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      dispatch(openAuthModal("login"));
      router.replace("/");
    }
  }, [isAuthLoading, user, dispatch, router]);

  // Tải danh sách hội thoại
  React.useEffect(() => {
    if (!user?.id) return;
    let isMounted = true;

    chatService
      .getMyConversations()
      .then((res) => {
        if (!isMounted) return;
        const list = res?.data || [];
        dispatch(setConversations(list));

        const initialId =
          queryConvId && list.some((c) => c._id === queryConvId)
            ? queryConvId
            : list[0]?._id || null;

        if (initialId) {
          dispatch(setActiveConversationId(initialId));
        }
      })
      .catch(() => {
        if (isMounted) {
          toast.add({
            type: "error",
            description: "Không thể tải danh sách cuộc trò chuyện.",
          });
        }
      })
      .finally(() => {
        if (isMounted) setIsLoadingConvs(false);
      });

    return () => {
      isMounted = false;
      dispatch(setActiveConversationId(null));
    };
  }, [user?.id, queryConvId, dispatch]);

  const activeConv = React.useMemo(
    () => conversations.find((c) => c._id === activeConversationId),
    [conversations, activeConversationId],
  );

  const getPartner = React.useCallback(
    (conv: ChatConversation) => {
      if (!user) return conv.shopId;
      return conv.buyerId._id === user.id ? conv.shopId : conv.buyerId;
    },
    [user],
  );

  const activePartner = activeConv ? getPartner(activeConv) : null;

  // Tải lịch sử tin nhắn, đánh dấu đã đọc & kiểm tra trạng thái Online của đối phương
  React.useEffect(() => {
    if (!activeConversationId || !user?.id) return;
    let isMounted = true;

    dispatch(
      markConversationAsReadLocal({
        conversationId: activeConversationId,
        currentUserId: user.id,
      }),
    );
    socket?.emit("mark_as_read", { conversationId: activeConversationId });

    if (activePartner?._id && socket && isConnected) {
      socket.emit(
        "check_online",
        { targetUserId: activePartner._id },
        (res: { isOnline?: boolean }) => {
          if (isMounted) {
            dispatch(
              setUserOnlineStatus({
                userId: activePartner._id,
                isOnline: Boolean(res?.isOnline),
              }),
            );
          }
        },
      );
    }

    if (!messagesByConv[activeConversationId]) {
      chatService
        .getMessages(activeConversationId, null, 25)
        .then((res) => {
          if (!isMounted || !res?.data) return;
          dispatch(
            setConversationMessages({
              conversationId: activeConversationId,
              messages: res.data.messages,
            }),
          );
          setCursorByConv((prev) => ({
            ...prev,
            [activeConversationId]: res.data!.nextCursor,
          }));
          setHasMoreByConv((prev) => ({
            ...prev,
            [activeConversationId]: res.data!.hasMore,
          }));
        })
        .finally(() => {
          if (isMounted) {
            setLoadedMsgConvs((prev) => ({
              ...prev,
              [activeConversationId]: true,
            }));
          }
        });
    }

    return () => {
      isMounted = false;
    };
  }, [
    activeConversationId,
    activePartner?._id,
    user?.id,
    socket,
    isConnected,
    dispatch,
    messagesByConv,
  ]);

  const productContext = React.useMemo<ChatProductRef | null>(() => {
    if (!activeConversationId || dismissedProductCtx[activeConversationId]) {
      return null;
    }
    if (activeConversationId in productContextByConv) {
      return productContextByConv[activeConversationId];
    }
    if (typeof window === "undefined") return null;
    const raw = sessionStorage.getItem(
      `chat_product_ctx_${activeConversationId}`,
    );
    if (!raw) return null;
    try {
      return JSON.parse(raw) as ChatProductRef;
    } catch {
      return null;
    }
  }, [activeConversationId, dismissedProductCtx, productContextByConv]);

  const dismissCurrentProductContext = React.useCallback(() => {
    if (!activeConversationId) return;
    if (typeof window !== "undefined") {
      sessionStorage.removeItem(`chat_product_ctx_${activeConversationId}`);
    }
    dispatch(
      setConversationProductContext({
        conversationId: activeConversationId,
        product: null,
      }),
    );
    setDismissedProductCtx((prev) => ({
      ...prev,
      [activeConversationId]: true,
    }));
  }, [activeConversationId, dispatch]);

  const handleCancelPendingImage = React.useCallback(() => {
    if (!pendingImage) return;
    socket?.emit("cancel_uploaded_image", {
      conversationId: pendingImage.conversationId,
      mediaPublicId: pendingImage.publicId,
    });
    setPendingImage(null);
  }, [pendingImage, socket]);

  const handleSelectConversation = React.useCallback(
    (nextConvId: string | null) => {
      if (pendingImage && pendingImage.conversationId !== nextConvId) {
        socket?.emit("cancel_uploaded_image", {
          conversationId: pendingImage.conversationId,
          mediaPublicId: pendingImage.publicId,
        });
        setPendingImage(null);
      }
      dispatch(setActiveConversationId(nextConvId));
    },
    [pendingImage, socket, dispatch],
  );

  // Upload file ảnh
  const uploadImageFile = React.useCallback(
    async (file: File) => {
      if (!activeConversationId) return;

      if (!file.type.startsWith("image/")) {
        toast.add({
          type: "error",
          description: "Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP).",
        });
        return;
      }

      if (file.size > MAX_CHAT_IMAGE_SIZE) {
        toast.add({
          type: "error",
          description: "Dung lượng ảnh không được vượt quá 5MB.",
        });
        return;
      }

      if (pendingImage) {
        socket?.emit("cancel_uploaded_image", {
          conversationId: pendingImage.conversationId,
          mediaPublicId: pendingImage.publicId,
        });
        setPendingImage(null);
      }

      setIsUploadingImage(true);
      try {
        const sigRes =
          await chatService.getChatUploadSignature(activeConversationId);
        if (!sigRes?.data) {
          throw new Error("Không thể khởi tạo phiên tải ảnh.");
        }

        const { signature, timestamp, folder, apiKey, cloudName, tags } =
          sigRes.data;

        const formData = new FormData();
        formData.append("file", file);
        formData.append("api_key", apiKey);
        formData.append("timestamp", String(timestamp));
        formData.append("signature", signature);
        if (folder) formData.append("folder", folder);
        if (tags) {
          const tagsStr = Array.isArray(tags) ? tags.join(",") : String(tags);
          formData.append("tags", tagsStr);
        }

        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          { method: "POST", body: formData },
        );

        if (!cloudRes.ok) {
          const errData = (await cloudRes
            .json()
            .catch(() => null)) as CloudinaryErrorResponse | null;
          throw new Error(
            errData?.error?.message || "Tải ảnh lên máy chủ thất bại.",
          );
        }

        const cloudData = (await cloudRes.json()) as {
          secure_url: string;
          public_id: string;
        };

        setPendingImage({
          conversationId: activeConversationId,
          url: cloudData.secure_url,
          publicId: cloudData.public_id,
        });
      } catch (error: unknown) {
        const errMsg =
          error instanceof Error ? error.message : "Lỗi tải ảnh lên.";
        toast.add({ type: "error", description: errMsg });
      } finally {
        setIsUploadingImage(false);
      }
    },
    [activeConversationId, pendingImage, socket],
  );

  const activePendingImage =
    pendingImage && pendingImage.conversationId === activeConversationId
      ? pendingImage
      : null;

  const emitMessageToServer = React.useCallback(
    (payload: {
      conversationId: string;
      clientMessageId: string;
      messageType: "text" | "image";
      content: string;
      mediaUrl: string;
      mediaPublicId: string;
      productRef: ChatProductRef | null;
    }) => {
      socket?.emit(
        "send_message",
        payload,
        (ack: {
          status: "ok" | "error";
          data?: ChatMessage;
          message?: string;
        }) => {
          if (ack?.status === "ok" && ack.data) {
            dispatch(
              confirmSentMessage({
                conversationId: payload.conversationId,
                clientMessageId: payload.clientMessageId,
                serverMessage: ack.data,
              }),
            );
          } else {
            dispatch(
              markOptimisticFailed({
                conversationId: payload.conversationId,
                clientMessageId: payload.clientMessageId,
              }),
            );
            toast.add({
              type: "error",
              description: ack?.message || "Gửi tin nhắn thất bại.",
            });
          }
        },
      );
    },
    [socket, dispatch],
  );

  const handleSendMessage = React.useCallback(
    (rawText: string, isQuickReply = false) => {
      const textToSend = rawText.trim();
      const imageToSend = isQuickReply ? null : activePendingImage;

      if (
        (!textToSend && !imageToSend) ||
        !activeConversationId ||
        !activeConv ||
        !user
      ) {
        return false;
      }

      if (!socket || !isConnected) {
        toast.add({
          type: "error",
          description: "Kết nối máy chủ đang gián đoạn, vui lòng thử lại.",
        });
        return false;
      }

      const partner = getPartner(activeConv);
      const clientMessageId = generateClientUuid();
      const attachedProduct = productContext;
      const messageType: "text" | "image" = imageToSend ? "image" : "text";

      const optimisticMsg: ChatMessage = {
        _id: clientMessageId,
        conversationId: activeConversationId,
        senderId: user.id,
        receiverId: partner._id,
        clientMessageId,
        messageType,
        content: textToSend,
        mediaUrl: imageToSend?.url || "",
        mediaPublicId: imageToSend?.publicId || "",
        productRef: attachedProduct,
        isRead: false,
        createdAt: new Date().toISOString(),
        status: "sending",
      };

      dispatch(addOptimisticMessage(optimisticMsg));
      if (!isQuickReply) {
        dispatch(
          setConversationDraft({
            conversationId: activeConversationId,
            draft: "",
          }),
        );
      }
      if (imageToSend) setPendingImage(null);
      if (attachedProduct) dismissCurrentProductContext();

      socket.emit("typing", {
        conversationId: activeConversationId,
        isTyping: false,
      });

      emitMessageToServer({
        conversationId: activeConversationId,
        clientMessageId,
        messageType,
        content: textToSend,
        mediaUrl: imageToSend?.url || "",
        mediaPublicId: imageToSend?.publicId || "",
        productRef: attachedProduct,
      });

      return true;
    },
    [
      activePendingImage,
      activeConversationId,
      activeConv,
      user,
      socket,
      isConnected,
      getPartner,
      productContext,
      dispatch,
      dismissCurrentProductContext,
      emitMessageToServer,
    ],
  );

  // Nút Retry cho tin nhắn lỗi mạng
  const handleRetryMessage = React.useCallback(
    (msg: ChatMessage) => {
      if (!socket || !isConnected || !msg.clientMessageId) {
        toast.add({
          type: "error",
          description: "Vui lòng đợi kết nối ổn định để gửi lại.",
        });
        return;
      }

      dispatch(
        markOptimisticRetrying({
          conversationId: msg.conversationId,
          clientMessageId: msg.clientMessageId,
        }),
      );

      emitMessageToServer({
        conversationId: msg.conversationId,
        clientMessageId: msg.clientMessageId,
        messageType: msg.messageType,
        content: msg.content,
        mediaUrl: msg.mediaUrl,
        mediaPublicId: msg.mediaPublicId,
        productRef: msg.productRef || null,
      });
    },
    [socket, isConnected, dispatch, emitMessageToServer],
  );

  const handleLoadOlderMessages = React.useCallback(async () => {
    if (!activeConversationId || isLoadingMore) return;
    const cursor = cursorByConv[activeConversationId];
    if (!cursor) return;

    setIsLoadingMore(true);
    try {
      const res = await chatService.getMessages(
        activeConversationId,
        cursor,
        25,
      );
      if (res?.data) {
        dispatch(
          setConversationMessages({
            conversationId: activeConversationId,
            messages: res.data.messages,
            prepend: true,
          }),
        );
        setCursorByConv((prev) => ({
          ...prev,
          [activeConversationId]: res.data!.nextCursor,
        }));
        setHasMoreByConv((prev) => ({
          ...prev,
          [activeConversationId]: res.data!.hasMore,
        }));
      }
    } finally {
      setIsLoadingMore(false);
    }
  }, [activeConversationId, isLoadingMore, cursorByConv, dispatch]);

  const isLoadingMsgs = Boolean(
    activeConversationId &&
    !messagesByConv[activeConversationId] &&
    !loadedMsgConvs[activeConversationId],
  );

  const activeMessages = React.useMemo(
    () =>
      activeConversationId ? messagesByConv[activeConversationId] || [] : [],
    [activeConversationId, messagesByConv],
  );

  const isPartnerTyping = activeConversationId
    ? Boolean(typingByConv[activeConversationId])
    : false;

  const isPartnerOnline = activePartner?._id
    ? Boolean(onlineByUserId[activePartner._id]) || isPartnerTyping
    : false;

  return {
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
    hasMoreOlder: activeConversationId
      ? Boolean(hasMoreByConv[activeConversationId])
      : false,
    productContext,
    initialDraft: activeConversationId
      ? draftsByConv[activeConversationId] || ""
      : "",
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
  };
}
