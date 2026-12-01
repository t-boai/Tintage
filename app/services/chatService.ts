import { http } from "@/lib/httpClient";

// interfaces
import { ApiRes } from "@/app/interfaces/apiRes.interfaces";
import {
  ChatConversation,
  GetMessagesResponse,
} from "@/app/interfaces/chat.interfaces";

export interface ChatUploadSignature {
  signature: string;
  timestamp: number;
  folder: string;
  apiKey: string;
  cloudName: string;
  tags: string | string[];
  maxFileSize?: string;
}

export const chatService = {
  getOrCreateConversation: async (
    shopId: string,
  ): Promise<ApiRes<ChatConversation>> => {
    return await http.post<ApiRes<ChatConversation>>("/chat/conversations", {
      shopId,
    });
  },

  getMyConversations: async (): Promise<ApiRes<ChatConversation[]>> => {
    return await http.get<ApiRes<ChatConversation[]>>("/chat/conversations");
  },

  getMessages: async (
    conversationId: string,
    cursor?: string | null,
    limit = 20,
  ): Promise<ApiRes<GetMessagesResponse>> => {
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor) query.append("cursor", cursor);

    return await http.get<ApiRes<GetMessagesResponse>>(
      `/chat/messages/${conversationId}?${query.toString()}`,
    );
  },

  getUnreadCount: async (): Promise<ApiRes<{ unreadTotal: number }>> => {
    return await http.get<ApiRes<{ unreadTotal: number }>>(
      "/chat/unread-count",
      { skipAuthModal: true },
    );
  },

  getChatUploadSignature: async (
    conversationId: string,
  ): Promise<ApiRes<ChatUploadSignature>> => {
    return await http.get<ApiRes<ChatUploadSignature>>(
      `/chat/upload-signature/${conversationId}`,
    );
  },
};
