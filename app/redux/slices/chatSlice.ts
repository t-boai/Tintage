import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  ChatConversation,
  ChatMessage,
  ChatProductRef,
} from "@/app/interfaces/chat.interfaces";

interface ChatState {
  conversations: ChatConversation[];
  messagesByConv: Record<string, ChatMessage[]>;
  productContextByConv: Record<string, ChatProductRef | null>;
  draftsByConv: Record<string, string>;
  typingByConv: Record<string, boolean>;
  onlineByUserId: Record<string, boolean>;
  activeConversationId: string | null;
  unreadTotal: number;
  isConnected: boolean;
}

const initialState: ChatState = {
  conversations: [],
  messagesByConv: {},
  productContextByConv: {},
  draftsByConv: {},
  typingByConv: {},
  onlineByUserId: {},
  activeConversationId: null,
  unreadTotal: 0,
  isConnected: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setSocketConnected: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },
    setUnreadTotal: (state, action: PayloadAction<number>) => {
      state.unreadTotal = Math.max(0, action.payload);
    },
    setConversations: (state, action: PayloadAction<ChatConversation[]>) => {
      state.conversations = action.payload;
    },
    setConversationProductContext: (
      state,
      action: PayloadAction<{
        conversationId: string;
        product: ChatProductRef | null;
      }>,
    ) => {
      state.productContextByConv[action.payload.conversationId] =
        action.payload.product;
    },
    upsertConversation: (state, action: PayloadAction<ChatConversation>) => {
      const incoming = action.payload;
      const idx = state.conversations.findIndex((c) => c._id === incoming._id);
      if (idx !== -1) {
        state.conversations[idx] = incoming;
      } else {
        state.conversations.unshift(incoming);
      }
    },
    setActiveConversationId: (state, action: PayloadAction<string | null>) => {
      state.activeConversationId = action.payload;
    },
    setConversationMessages: (
      state,
      action: PayloadAction<{
        conversationId: string;
        messages: ChatMessage[];
        prepend?: boolean;
      }>,
    ) => {
      const { conversationId, messages, prepend } = action.payload;
      const current = state.messagesByConv[conversationId] || [];
      if (prepend) {
        const existingIds = new Set(current.map((m) => m._id));
        const uniqueOlder = messages.filter((m) => !existingIds.has(m._id));
        state.messagesByConv[conversationId] = [...uniqueOlder, ...current];
      } else {
        state.messagesByConv[conversationId] = messages;
      }
    },
    addOptimisticMessage: (state, action: PayloadAction<ChatMessage>) => {
      const msg = action.payload;
      const list = state.messagesByConv[msg.conversationId] || [];
      list.push(msg);
      state.messagesByConv[msg.conversationId] = list;
    },
    confirmSentMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        clientMessageId: string;
        serverMessage: ChatMessage;
      }>,
    ) => {
      const { conversationId, clientMessageId, serverMessage } = action.payload;
      const list = state.messagesByConv[conversationId] || [];
      const idx = list.findIndex(
        (m) =>
          m.clientMessageId === clientMessageId || m._id === serverMessage._id,
      );
      if (idx !== -1) {
        list[idx] = { ...serverMessage, status: "sent" };
      } else {
        list.push({ ...serverMessage, status: "sent" });
      }
      state.messagesByConv[conversationId] = list;

      // Đẩy cuộc hội thoại lên đầu danh sách bên trái
      const convIdx = state.conversations.findIndex(
        (c) => c._id === conversationId,
      );
      if (convIdx !== -1) {
        const conv = state.conversations[convIdx];
        conv.lastMessage =
          serverMessage.messageType === "image"
            ? "[Hình ảnh]"
            : serverMessage.content;
        conv.lastSenderId = serverMessage.senderId;
        conv.lastMessageAt = serverMessage.createdAt;
        state.conversations.splice(convIdx, 1);
        state.conversations.unshift(conv);
      }
    },
    markOptimisticFailed: (
      state,
      action: PayloadAction<{
        conversationId: string;
        clientMessageId: string;
      }>,
    ) => {
      const { conversationId, clientMessageId } = action.payload;
      const list = state.messagesByConv[conversationId] || [];
      const idx = list.findIndex((m) => m.clientMessageId === clientMessageId);
      if (idx !== -1) {
        list[idx].status = "failed";
      }
    },
    receiveIncomingMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        message: ChatMessage;
        currentUserId: string;
      }>,
    ) => {
      const { conversationId, message, currentUserId } = action.payload;
      const list = state.messagesByConv[conversationId] || [];
      const isDuplicate = list.some(
        (m) =>
          m._id === message._id ||
          (message.clientMessageId &&
            m.clientMessageId === message.clientMessageId),
      );
      if (!isDuplicate) {
        list.push({ ...message, status: "sent" });
        state.messagesByConv[conversationId] = list;
      }

      const isViewingThisConv = state.activeConversationId === conversationId;
      const convIdx = state.conversations.findIndex(
        (c) => c._id === conversationId,
      );

      if (convIdx !== -1) {
        const conv = state.conversations[convIdx];
        conv.lastMessage =
          message.messageType === "image" ? "[Hình ảnh]" : message.content;
        conv.lastSenderId = message.senderId;
        conv.lastMessageAt = message.createdAt;

        if (!isViewingThisConv) {
          const isBuyer = conv.buyerId._id === currentUserId;
          if (isBuyer) conv.unreadCountBuyer += 1;
          else conv.unreadCountShop += 1;
          state.unreadTotal += 1;
        }

        state.conversations.splice(convIdx, 1);
        state.conversations.unshift(conv);
      } else if (!isViewingThisConv) {
        state.unreadTotal += 1;
      }
    },
    markConversationAsReadLocal: (
      state,
      action: PayloadAction<{
        conversationId: string;
        currentUserId: string;
      }>,
    ) => {
      const { conversationId, currentUserId } = action.payload;
      const conv = state.conversations.find((c) => c._id === conversationId);
      if (conv) {
        const isBuyer = conv.buyerId._id === currentUserId;
        const cleared = isBuyer ? conv.unreadCountBuyer : conv.unreadCountShop;
        if (isBuyer) conv.unreadCountBuyer = 0;
        else conv.unreadCountShop = 0;
        state.unreadTotal = Math.max(0, state.unreadTotal - cleared);
      }
    },
    markPeerMessagesRead: (
      state,
      action: PayloadAction<{ conversationId: string }>,
    ) => {
      const list = state.messagesByConv[action.payload.conversationId];
      if (list) {
        list.forEach((m) => {
          m.isRead = true;
        });
      }
    },
    resetChatState: () => initialState,
    setConversationDraft: (
      state,
      action: PayloadAction<{ conversationId: string; draft: string }>,
    ) => {
      state.draftsByConv[action.payload.conversationId] = action.payload.draft;
    },
    setPeerTyping: (
      state,
      action: PayloadAction<{ conversationId: string; isTyping: boolean }>,
    ) => {
      state.typingByConv[action.payload.conversationId] =
        action.payload.isTyping;
    },
    setUserOnlineStatus: (
      state,
      action: PayloadAction<{ userId: string; isOnline: boolean }>,
    ) => {
      state.onlineByUserId[action.payload.userId] = action.payload.isOnline;
    },
    markOptimisticRetrying: (
      state,
      action: PayloadAction<{
        conversationId: string;
        clientMessageId: string;
      }>,
    ) => {
      const { conversationId, clientMessageId } = action.payload;
      const list = state.messagesByConv[conversationId] || [];
      const idx = list.findIndex((m) => m.clientMessageId === clientMessageId);
      if (idx !== -1) {
        list[idx].status = "sending";
      }
    },
  },
});

export const {
  setSocketConnected,
  setUnreadTotal,
  setConversations,
  setConversationProductContext,
  upsertConversation,
  setActiveConversationId,
  setConversationMessages,
  addOptimisticMessage,
  confirmSentMessage,
  markOptimisticFailed,
  receiveIncomingMessage,
  markConversationAsReadLocal,
  markPeerMessagesRead,
  resetChatState,
  setConversationDraft,
  setPeerTyping,
  setUserOnlineStatus,
  markOptimisticRetrying,
} = chatSlice.actions;
export default chatSlice.reducer;
