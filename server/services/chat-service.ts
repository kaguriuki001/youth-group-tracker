/**
 * Chat Service
 * Provides real-time messaging between members and groups
 */

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: number;
  senderName: string;
  content: string;
  timestamp: Date;
  read: boolean;
  attachments?: string[];
}

export interface Conversation {
  id: string;
  type: "direct" | "group";
  participants: number[];
  name?: string;
  createdAt: Date;
  lastMessageAt: Date;
  lastMessage?: string;
}

// In-memory chat store (in production, use database)
const conversationStore: Map<string, Conversation> = new Map();
const messageStore: Map<string, ChatMessage[]> = new Map();
const activeUsers: Map<number, Set<string>> = new Map(); // userId -> set of conversation IDs

/**
 * Create a new conversation
 */
export function createConversation(
  type: "direct" | "group",
  participants: number[],
  name?: string
): Conversation {
  const conversationId = `conv_${Date.now()}_${Math.random()}`;
  const conversation: Conversation = {
    id: conversationId,
    type,
    participants,
    name: name || (type === "direct" ? `Chat with ${participants.join(", ")}` : name),
    createdAt: new Date(),
    lastMessageAt: new Date(),
  };

  conversationStore.set(conversationId, conversation);
  messageStore.set(conversationId, []);

  console.log(`[CHAT] Created ${type} conversation: ${conversationId}`);
  return conversation;
}

/**
 * Send a message
 */
export function sendMessage(
  conversationId: string,
  senderId: number,
  senderName: string,
  content: string,
  attachments?: string[]
): ChatMessage | null {
  const conversation = conversationStore.get(conversationId);
  if (!conversation) {
    console.error(`Conversation not found: ${conversationId}`);
    return null;
  }

  const message: ChatMessage = {
    id: `msg_${Date.now()}_${Math.random()}`,
    conversationId,
    senderId,
    senderName,
    content,
    timestamp: new Date(),
    read: false,
    attachments,
  };

  const messages = messageStore.get(conversationId) || [];
  messages.push(message);
  messageStore.set(conversationId, messages);

  // Update conversation last message
  conversation.lastMessageAt = new Date();
  conversation.lastMessage = content;

  console.log(`[CHAT] Message sent in ${conversationId}: ${senderName} - ${content.substring(0, 50)}...`);
  return message;
}

/**
 * Get conversation messages
 */
export function getMessages(conversationId: string, limit: number = 50): ChatMessage[] {
  const messages = messageStore.get(conversationId) || [];
  return messages.slice(-limit);
}

/**
 * Mark messages as read
 */
export function markMessagesAsRead(conversationId: string, userId: number): number {
  const messages = messageStore.get(conversationId) || [];
  let count = 0;

  messages.forEach((msg) => {
    if (!msg.read && msg.senderId !== userId) {
      msg.read = true;
      count++;
    }
  });

  return count;
}

/**
 * Get unread message count for user
 */
export function getUnreadMessageCount(userId: number): number {
  let count = 0;

  messageStore.forEach((messages) => {
    messages.forEach((msg) => {
      if (!msg.read && msg.senderId !== userId) {
        count++;
      }
    });
  });

  return count;
}

/**
 * Get user conversations
 */
export function getUserConversations(userId: number): Conversation[] {
  const conversations: Conversation[] = [];

  conversationStore.forEach((conv) => {
    if (conv.participants.includes(userId)) {
      conversations.push(conv);
    }
  });

  // Sort by last message time
  return conversations.sort((a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime());
}

/**
 * Get or create direct conversation between two users
 */
export function getDirectConversation(userId1: number, userId2: number): Conversation {
  // Check if conversation already exists
  for (const [, conv] of conversationStore) {
    if (
      conv.type === "direct" &&
      conv.participants.length === 2 &&
      conv.participants.includes(userId1) &&
      conv.participants.includes(userId2)
    ) {
      return conv;
    }
  }

  // Create new conversation
  return createConversation("direct", [userId1, userId2]);
}

/**
 * Search messages
 */
export function searchMessages(conversationId: string, query: string): ChatMessage[] {
  const messages = messageStore.get(conversationId) || [];
  const lowerQuery = query.toLowerCase();

  return messages.filter(
    (msg) =>
      msg.content.toLowerCase().includes(lowerQuery) ||
      msg.senderName.toLowerCase().includes(lowerQuery)
  );
}

/**
 * Delete message
 */
export function deleteMessage(conversationId: string, messageId: string): boolean {
  const messages = messageStore.get(conversationId);
  if (!messages) return false;

  const index = messages.findIndex((m) => m.id === messageId);
  if (index !== -1) {
    messages.splice(index, 1);
    return true;
  }

  return false;
}

/**
 * Get conversation details
 */
export function getConversation(conversationId: string): Conversation | null {
  return conversationStore.get(conversationId) || null;
}

/**
 * Add user to group conversation
 */
export function addUserToConversation(conversationId: string, userId: number): boolean {
  const conversation = conversationStore.get(conversationId);
  if (!conversation) return false;

  if (!conversation.participants.includes(userId)) {
    conversation.participants.push(userId);
    console.log(`[CHAT] User ${userId} added to conversation ${conversationId}`);
    return true;
  }

  return false;
}

/**
 * Remove user from conversation
 */
export function removeUserFromConversation(conversationId: string, userId: number): boolean {
  const conversation = conversationStore.get(conversationId);
  if (!conversation) return false;

  const index = conversation.participants.indexOf(userId);
  if (index !== -1) {
    conversation.participants.splice(index, 1);
    console.log(`[CHAT] User ${userId} removed from conversation ${conversationId}`);
    return true;
  }

  return false;
}

/**
 * Get message count for conversation
 */
export function getMessageCount(conversationId: string): number {
  return (messageStore.get(conversationId) || []).length;
}

/**
 * Clear conversation (delete all messages)
 */
export function clearConversation(conversationId: string): boolean {
  if (messageStore.has(conversationId)) {
    messageStore.set(conversationId, []);
    return true;
  }
  return false;
}

/**
 * Export conversation as text
 */
export function exportConversationAsText(conversationId: string): string {
  const conversation = conversationStore.get(conversationId);
  const messages = messageStore.get(conversationId) || [];

  if (!conversation) return "";

  let text = `Conversation: ${conversation.name || conversationId}\n`;
  text += `Created: ${conversation.createdAt.toLocaleString()}\n`;
  text += `Participants: ${conversation.participants.join(", ")}\n`;
  text += `\n--- Messages ---\n\n`;

  messages.forEach((msg) => {
    text += `[${msg.timestamp.toLocaleTimeString()}] ${msg.senderName}: ${msg.content}\n`;
  });

  return text;
}

/**
 * Get active users in conversation
 */
export function getActiveUsersInConversation(conversationId: string): number[] {
  const activeUserIds: number[] = [];

  activeUsers.forEach((conversations, userId) => {
    if (conversations.has(conversationId)) {
      activeUserIds.push(userId);
    }
  });

  return activeUserIds;
}

/**
 * Mark user as active in conversation
 */
export function markUserActive(userId: number, conversationId: string): void {
  if (!activeUsers.has(userId)) {
    activeUsers.set(userId, new Set());
  }
  activeUsers.get(userId)!.add(conversationId);
}

/**
 * Mark user as inactive in conversation
 */
export function markUserInactive(userId: number, conversationId: string): void {
  if (activeUsers.has(userId)) {
    activeUsers.get(userId)!.delete(conversationId);
  }
}
