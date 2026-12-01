"use client";

import * as React from "react";

// socket
import { io, Socket } from "socket.io-client";

// redux
import { useAppDispatch, useAppSelector } from "@/app/redux/hook";
import {
  setSocketConnected,
  setUnreadTotal,
  setConversations,
  receiveIncomingMessage,
  markPeerMessagesRead,
  resetChatState,
  setPeerTyping,
} from "@/app/redux/slices/chatSlice";

// service & interface
import { chatService } from "@/app/services/chatService";
import { ChatMessage } from "@/app/interfaces/chat.interfaces";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

interface SocketContextValue {
  socket: Socket | null;
}

const SocketContext = React.createContext<SocketContextValue>({ socket: null });

export const useSocket = () => React.useContext(SocketContext);

export default function SocketProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const activeConversationId = useAppSelector(
    (state) => state.chat.activeConversationId,
  );
  const conversations = useAppSelector((state) => state.chat.conversations);

  const [socketInstance, setSocketInstance] = React.useState<Socket | null>(
    null,
  );
  const activeConvRef = React.useRef<string | null>(null);
  const conversationsRef = React.useRef(conversations);

  React.useEffect(() => {
    activeConvRef.current = activeConversationId;
  }, [activeConversationId]);

  React.useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  React.useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      dispatch(resetChatState());
      return;
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;
    if (!token) return;

    chatService
      .getUnreadCount()
      .then((res) => {
        if (res?.data) {
          dispatch(setUnreadTotal(res.data.unreadTotal));
        }
      })
      .catch(() => null);

    const socket = io(API_BASE_URL, {
      auth: { token },
      withCredentials: true,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1500,
    });

    socket.on("connect", () => {
      setSocketInstance(socket);
      dispatch(setSocketConnected(true));
    });

    socket.on("disconnect", () => {
      setSocketInstance(null);
      dispatch(setSocketConnected(false));
    });

    // Tự động Refresh Token nếu JWT hết hạn lúc Handshake
    socket.on("connect_error", async (err: Error) => {
      dispatch(setSocketConnected(false));
      if (err.message === "UNAUTHORIZED") {
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh-token`, {
            method: "GET",
            credentials: "include",
          });
          if (!refreshRes.ok) return;
          const data = (await refreshRes.json()) as { accessToken?: string };
          if (data.accessToken) {
            localStorage.setItem("accessToken", data.accessToken);
            socket.auth = { token: data.accessToken };
            socket.connect();
          }
        } catch {}
      }
    });

    socket.on(
      "new_message",
      (payload: { conversationId: string; message: ChatMessage }) => {
        const { conversationId, message } = payload;

        dispatch(
          receiveIncomingMessage({
            conversationId,
            message,
            currentUserId: user.id,
          }),
        );

        // Nếu đang mở sẵn phòng chat này -> đánh dấu đã đọc
        if (activeConvRef.current === conversationId) {
          socket.emit("mark_as_read", { conversationId });
        }

        // Nếu là hội thoại mới chưa có trong danh sách bên trái -> tải lại danh sách
        const exists = conversationsRef.current.some(
          (c) => c._id === conversationId,
        );
        if (!exists) {
          chatService
            .getMyConversations()
            .then((res) => {
              if (res?.data) dispatch(setConversations(res.data));
            })
            .catch(() => null);
        }
      },
    );

    socket.on("messages_read", (payload: { conversationId: string }) => {
      dispatch(
        markPeerMessagesRead({ conversationId: payload.conversationId }),
      );
    });

    socket.on(
      "peer_typing",
      (payload: { conversationId: string; isTyping: boolean }) => {
        dispatch(
          setPeerTyping({
            conversationId: payload.conversationId,
            isTyping: payload.isTyping,
          }),
        );
      },
    );

    return () => {
      socket.disconnect();
      setSocketInstance(null);
      dispatch(setSocketConnected(false));
    };
  }, [isAuthenticated, user?.id, dispatch]);

  return (
    <SocketContext.Provider value={{ socket: socketInstance }}>
      {children}
    </SocketContext.Provider>
  );
}
