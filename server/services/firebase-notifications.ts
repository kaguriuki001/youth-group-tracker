/**
 * Firebase Cloud Messaging Integration
 * Handles production push notifications for reminders, approvals, and events
 */

import admin from "firebase-admin";

// Initialize Firebase Admin SDK
// Note: In production, use environment variables for credentials
const initializeFirebase = () => {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      } as any),
    });
  }
};

export interface PushNotificationPayload {
  title: string;
  body: string;
  type: "reminder" | "approval" | "event" | "system";
  data?: Record<string, string>;
  icon?: string;
  badge?: string;
  sound?: string;
}

export interface SendNotificationOptions {
  webpush?: any;
  apns?: any;
  android?: any;
}

/**
 * Send push notification to a single device
 */
export async function sendPushNotification(
  deviceToken: string,
  payload: PushNotificationPayload,
  options?: SendNotificationOptions
): Promise<string> {
  try {
    initializeFirebase();

        const message: any = {
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      webpush: options?.webpush || {
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || "/icon-192x192.png",
          badge: payload.badge || "/badge-72x72.png",
          sound: payload.sound || "default",
        },
      },
      apns: options?.apns || {
        payload: {
          aps: {
            alert: {
              title: payload.title,
              body: payload.body,
            },
            sound: payload.sound || "default",
            badge: 1,
          } as any,
        },
      } as any,
      android: options?.android || {
        priority: "high",
        notification: {
          title: payload.title,
          body: payload.body,
          icon: payload.icon || "ic_notification",
          sound: payload.sound || "default",
        },
      },
    };

    const messageId = await admin.messaging().send(message);
    console.log(`[FCM] Notification sent successfully: ${messageId}`);
    return messageId;
  } catch (error) {
    console.error("[FCM] Error sending notification:", error);
    throw error;
  }
}

/**
 * Send push notification to multiple devices
 */
export async function sendMulticastNotification(
  deviceTokens: string[],
  payload: PushNotificationPayload,
  options?: SendNotificationOptions
): Promise<any> {
  try {
    initializeFirebase();

    const message: any = {
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      webpush: options?.webpush,
      apns: options?.apns,
      android: options?.android,
    };

    const response = await (admin.messaging() as any).sendMulticast({
      ...message,
      tokens: deviceTokens,
    } as any);

    console.log(`[FCM] Multicast notification sent: ${response.successCount} successful, ${response.failureCount} failed`);
    return response;
  } catch (error) {
    console.error("[FCM] Error sending multicast notification:", error);
    throw error;
  }
}

/**
 * Send notification to a topic (broadcast)
 */
export async function sendTopicNotification(
  topic: string,
  payload: PushNotificationPayload,
  options?: SendNotificationOptions
): Promise<any> {
  try {
    initializeFirebase();

    const message: any = {
      topic,
      notification: {
        title: payload.title,
        body: payload.body,
        imageUrl: payload.icon,
      },
      data: {
        type: payload.type,
        ...payload.data,
      },
      webpush: options?.webpush,
      apns: options?.apns,
      android: options?.android,
    };

    const messageId = await admin.messaging().send(message);
    console.log(`[FCM] Topic notification sent to ${topic}: ${messageId}`);
    return messageId;
  } catch (error) {
    console.error("[FCM] Error sending topic notification:", error);
    throw error;
  }
}

/**
 * Subscribe device to topic
 */
export async function subscribeToTopic(deviceToken: string, topic: string): Promise<void> {
  try {
    initializeFirebase();
    await admin.messaging().subscribeToTopic(deviceToken, topic);
    console.log(`[FCM] Device subscribed to topic: ${topic}`);
  } catch (error) {
    console.error("[FCM] Error subscribing to topic:", error);
    throw error;
  }
}

/**
 * Unsubscribe device from topic
 */
export async function unsubscribeFromTopic(deviceToken: string, topic: string): Promise<void> {
  try {
    initializeFirebase();
    await admin.messaging().unsubscribeFromTopic(deviceToken, topic);
    console.log(`[FCM] Device unsubscribed from topic: ${topic}`);
  } catch (error) {
    console.error("[FCM] Error unsubscribing from topic:", error);
    throw error;
  }
}

/**
 * Send reminder notification
 */
export async function sendReminderNotification(
  deviceToken: string,
  reminderTitle: string,
  reminderBody: string,
  reminderId: string
): Promise<string> {
  return sendPushNotification(deviceToken, {
    title: `📢 ${reminderTitle}`,
    body: reminderBody,
    type: "reminder",
    data: {
      reminderId,
      action: "view_reminder",
    },
    icon: "/icon-reminder.png",
    sound: "notification",
  });
}

/**
 * Send approval notification
 */
export async function sendApprovalNotification(
  deviceToken: string,
  approvalTitle: string,
  approvalBody: string,
  approvalId: string
): Promise<string> {
  return sendPushNotification(deviceToken, {
    title: `✅ ${approvalTitle}`,
    body: approvalBody,
    type: "approval",
    data: {
      approvalId,
      action: "view_approval",
    },
    icon: "/icon-approval.png",
    sound: "notification",
  });
}

/**
 * Send event notification
 */
export async function sendEventNotification(
  deviceToken: string,
  eventTitle: string,
  eventBody: string,
  eventId: string
): Promise<string> {
  return sendPushNotification(deviceToken, {
    title: `📅 ${eventTitle}`,
    body: eventBody,
    type: "event",
    data: {
      eventId,
      action: "view_event",
    },
    icon: "/icon-event.png",
    sound: "notification",
  });
}

/**
 * Send bulk reminder to group
 */
export async function sendBulkReminder(
  deviceTokens: string[],
  reminderTitle: string,
  reminderBody: string
): Promise<admin.messaging.BatchResponse> {
  return sendMulticastNotification(deviceTokens, {
    title: `📢 ${reminderTitle}`,
    body: reminderBody,
    type: "reminder",
    icon: "/icon-reminder.png",
    sound: "notification",
  });
}

/**
 * Send announcement to topic
 */
export async function sendAnnouncement(
  topic: string,
  announcementTitle: string,
  announcementBody: string
): Promise<string> {
  return sendTopicNotification(topic, {
    title: `📣 ${announcementTitle}`,
    body: announcementBody,
    type: "system",
    icon: "/icon-announcement.png",
    sound: "notification",
  });
}

/**
 * Get device token from user
 * (This would be called from the frontend when user grants notification permission)
 */
export async function registerDeviceToken(userId: string, deviceToken: string): Promise<void> {
  try {
    initializeFirebase();
    // TODO: Store device token in database associated with user
    console.log(`[FCM] Device token registered for user ${userId}`);
  } catch (error) {
    console.error("[FCM] Error registering device token:", error);
    throw error;
  }
}

/**
 * Unregister device token
 */
export async function unregisterDeviceToken(userId: string, deviceToken: string): Promise<void> {
  try {
    initializeFirebase();
    // TODO: Remove device token from database
    console.log(`[FCM] Device token unregistered for user ${userId}`);
  } catch (error) {
    console.error("[FCM] Error unregistering device token:", error);
    throw error;
  }
}

console.log("[FCM] Firebase Cloud Messaging initialized");
