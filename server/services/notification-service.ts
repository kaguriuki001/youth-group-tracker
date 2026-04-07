/**
 * Notification Service
 * Handles push notifications for reminders, approvals, and event updates
 */

export interface Notification {
  id: string;
  userId: number;
  title: string;
  body: string;
  type: "reminder" | "approval" | "event" | "system";
  relatedId?: number;
  relatedType?: string;
  read: boolean;
  createdAt: Date;
  expiresAt?: Date;
}

export interface NotificationPayload {
  title: string;
  body: string;
  type: "reminder" | "approval" | "event" | "system";
  relatedId?: number;
  relatedType?: string;
  data?: Record<string, string>;
}

// In-memory notification store (in production, use database)
const notificationStore: Map<string, Notification[]> = new Map();

/**
 * Send notification to user
 */
export async function sendNotification(userId: number, payload: NotificationPayload): Promise<{ success: boolean; message: string }> {
  try {
    const notification: Notification = {
      id: `notif_${Date.now()}_${Math.random()}`,
      userId,
      title: payload.title,
      body: payload.body,
      type: payload.type,
      relatedId: payload.relatedId,
      relatedType: payload.relatedType,
      read: false,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    };

    const key = `user_${userId}`;
    if (!notificationStore.has(key)) {
      notificationStore.set(key, []);
    }
    notificationStore.get(key)!.push(notification);

    // In test mode, log notification
    if (process.env.NODE_ENV === "development") {
      console.log(`[NOTIFICATION] ${payload.type.toUpperCase()}: ${payload.title} → User ${userId}`);
    }

    // TODO: In production, integrate with Expo Push Notifications or Firebase Cloud Messaging
    // const message = {
    //   notification: {
    //     title: payload.title,
    //     body: payload.body,
    //   },
    //   data: payload.data || {},
    //   tokens: [userPushToken],
    // };
    // await admin.messaging().sendMulticast(message);

    return { success: true, message: "Notification sent successfully" };
  } catch (error) {
    console.error("Error sending notification:", error);
    return { success: false, message: "Failed to send notification" };
  }
}

/**
 * Send reminder notification
 */
export async function sendReminderNotification(userId: number, title: string, message: string): Promise<{ success: boolean; message: string }> {
  return sendNotification(userId, {
    title,
    body: message,
    type: "reminder",
  });
}

/**
 * Send approval notification
 */
export async function sendApprovalNotification(
  userId: number,
  itemType: string,
  itemId: number,
  action: string
): Promise<{ success: boolean; message: string }> {
  return sendNotification(userId, {
    title: `${itemType} ${action}`,
    body: `A ${itemType} requires your approval`,
    type: "approval",
    relatedId: itemId,
    relatedType: itemType,
  });
}

/**
 * Send event notification
 */
export async function sendEventNotification(userId: number, eventTitle: string, eventDate: Date): Promise<{ success: boolean; message: string }> {
  return sendNotification(userId, {
    title: "Upcoming Event",
    body: `${eventTitle} is scheduled for ${eventDate.toLocaleDateString()}`,
    type: "event",
  });
}

/**
 * Send batch notifications to multiple users
 */
export async function sendBatchNotifications(userIds: number[], payload: NotificationPayload): Promise<{ success: boolean; message: string }> {
  try {
    const results = await Promise.all(userIds.map((userId) => sendNotification(userId, payload)));

    const successCount = results.filter((r) => r.success).length;
    return { success: true, message: `Sent to ${successCount}/${userIds.length} users` };
  } catch (error) {
    console.error("Error sending batch notifications:", error);
    return { success: false, message: "Failed to send batch notifications" };
  }
}

/**
 * Get user notifications
 */
export function getUserNotifications(userId: number, limit: number = 50): Notification[] {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key) || [];

  // Filter out expired notifications
  const activeNotifications = notifications.filter((n) => !n.expiresAt || new Date() < n.expiresAt);

  // Return most recent first, limited
  return activeNotifications.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, limit);
}

/**
 * Mark notification as read
 */
export function markNotificationAsRead(userId: number, notificationId: string): boolean {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key);

  if (!notifications) return false;

  const notification = notifications.find((n) => n.id === notificationId);
  if (notification) {
    notification.read = true;
    return true;
  }

  return false;
}

/**
 * Mark all notifications as read
 */
export function markAllNotificationsAsRead(userId: number): number {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key);

  if (!notifications) return 0;

  let count = 0;
  notifications.forEach((n) => {
    if (!n.read) {
      n.read = true;
      count++;
    }
  });

  return count;
}

/**
 * Get unread notification count
 */
export function getUnreadCount(userId: number): number {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key) || [];
  return notifications.filter((n) => !n.read).length;
}

/**
 * Delete notification
 */
export function deleteNotification(userId: number, notificationId: string): boolean {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key);

  if (!notifications) return false;

  const index = notifications.findIndex((n) => n.id === notificationId);
  if (index !== -1) {
    notifications.splice(index, 1);
    return true;
  }

  return false;
}

/**
 * Clear all notifications for user
 */
export function clearAllNotifications(userId: number): number {
  const key = `user_${userId}`;
  const notifications = notificationStore.get(key);

  if (!notifications) return 0;

  const count = notifications.length;
  notificationStore.delete(key);
  return count;
}
