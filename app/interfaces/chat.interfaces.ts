export interface ChatUserSummary {
  _id: string;
  fullName: string;
  avatar?: string;
  isVerifiedSeller?: boolean;
  shopLocation?: {
    province?: string;
  };
}

export interface ChatProductRef {
  productId: string;
  name: string;
  price: number;
  image: string;
  slug: string;
}

export interface ChatConversation {
  _id: string;
  buyerId: ChatUserSummary;
  shopId: ChatUserSummary;
  lastMessage: string;
  lastSenderId?: string;
  lastMessageAt: string;
  unreadCountBuyer: number;
  unreadCountShop: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  _id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  clientMessageId?: string;
  messageType: "text" | "image";
  content: string;
  mediaUrl: string;
  mediaPublicId: string;
  productRef?: ChatProductRef | null;
  isRead: boolean;
  createdAt: string;
  status?: "sending" | "sent" | "failed";
}

export interface GetMessagesResponse {
  messages: ChatMessage[];
  nextCursor: string | null;
  hasMore: boolean;
}
