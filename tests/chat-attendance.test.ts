import { describe, it, expect, beforeEach } from "vitest";
import {
  createConversation,
  sendMessage,
  getMessages,
  markMessagesAsRead,
  getUnreadMessageCount,
  getUserConversations,
  getDirectConversation,
  searchMessages,
  deleteMessage,
  getConversation,
  addUserToConversation,
  removeUserFromConversation,
  exportConversationAsText,
} from "../server/services/chat-service";
import {
  generateEventQRCode,
  checkInMemberViaQR,
  checkOutMember,
  markMemberPresent,
  markMemberAbsent,
  markMemberLate,
  getEventAttendance,
  getMemberAttendanceHistory,
  generateAttendanceReport,
  exportAttendanceAsCSV,
  getMemberAttendanceStats,
} from "../server/services/attendance-service";

describe("Chat Service", () => {
  describe("createConversation", () => {
    it("should create a direct conversation", () => {
      const conv = createConversation("direct", [1, 2]);
      expect(conv.type).toBe("direct");
      expect(conv.participants).toContain(1);
      expect(conv.participants).toContain(2);
    });

    it("should create a group conversation", () => {
      const conv = createConversation("group", [1, 2, 3], "Team Meeting");
      expect(conv.type).toBe("group");
      expect(conv.name).toBe("Team Meeting");
      expect(conv.participants.length).toBe(3);
    });
  });

  describe("sendMessage", () => {
    it("should send a message to conversation", () => {
      const conv = createConversation("direct", [1, 2]);
      const msg = sendMessage(conv.id, 1, "John", "Hello there!");

      expect(msg).not.toBeNull();
      expect(msg?.content).toBe("Hello there!");
      expect(msg?.senderId).toBe(1);
    });

    it("should return null for non-existent conversation", () => {
      const msg = sendMessage("invalid_conv", 1, "John", "Hello");
      expect(msg).toBeNull();
    });
  });

  describe("getMessages", () => {
    it("should retrieve conversation messages", () => {
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Message 1");
      sendMessage(conv.id, 2, "Sarah", "Message 2");

      const messages = getMessages(conv.id);
      expect(messages.length).toBe(2);
      expect(messages[0].content).toBe("Message 1");
    });

    it("should respect limit parameter", () => {
      const conv = createConversation("direct", [1, 2]);

      for (let i = 0; i < 10; i++) {
        sendMessage(conv.id, 1, "John", `Message ${i}`);
      }

      const messages = getMessages(conv.id, 5);
      expect(messages.length).toBe(5);
    });
  });

  describe("markMessagesAsRead", () => {
    it("should mark messages as read", () => {
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Message 1");
      sendMessage(conv.id, 1, "John", "Message 2");

      const readCount = markMessagesAsRead(conv.id, 2);
      expect(readCount).toBe(2);

      const messages = getMessages(conv.id);
      expect(messages.every((m) => m.read)).toBe(true);
    });
  });

  describe("getUnreadMessageCount", () => {
    it("should count unread messages for user", () => {
      // Clear previous test data by checking count before
      const initialCount = getUnreadMessageCount(2);
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Message 1");
      sendMessage(conv.id, 1, "John", "Message 2");

      let count = getUnreadMessageCount(2);
      expect(count).toBe(initialCount + 2);

      markMessagesAsRead(conv.id, 2);
      count = getUnreadMessageCount(2);
      expect(count).toBe(initialCount);
    });
  });

  describe("getDirectConversation", () => {
    it("should get existing direct conversation", () => {
      // First get or create a conversation
      const conv1 = getDirectConversation(5, 6);
      // Second call should return the same conversation
      const conv2 = getDirectConversation(5, 6);

      expect(conv2.id).toBe(conv1.id);
    });

    it("should create new conversation if not exists", () => {
      const conv = getDirectConversation(3, 4);
      expect(conv.type).toBe("direct");
      expect(conv.participants).toContain(3);
      expect(conv.participants).toContain(4);
    });
  });

  describe("searchMessages", () => {
    it("should search messages by content", () => {
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Hello world");
      sendMessage(conv.id, 2, "Sarah", "How are you?");

      const results = searchMessages(conv.id, "hello");
      expect(results.length).toBe(1);
      expect(results[0].content).toContain("Hello");
    });

    it("should search messages by sender name", () => {
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Message 1");
      sendMessage(conv.id, 2, "Sarah", "Message 2");

      const results = searchMessages(conv.id, "john");
      expect(results.length).toBe(1);
      expect(results[0].senderName).toBe("John");
    });
  });

  describe("deleteMessage", () => {
    it("should delete a message", () => {
      const conv = createConversation("direct", [1, 2]);
      const msg = sendMessage(conv.id, 1, "John", "Delete me");

      const deleted = deleteMessage(conv.id, msg!.id);
      expect(deleted).toBe(true);

      const messages = getMessages(conv.id);
      expect(messages.length).toBe(0);
    });
  });

  describe("addUserToConversation", () => {
    it("should add user to group conversation", () => {
      const conv = createConversation("group", [1, 2], "Team");
      const added = addUserToConversation(conv.id, 3);

      expect(added).toBe(true);
      expect(conv.participants).toContain(3);
    });
  });

  describe("exportConversationAsText", () => {
    it("should export conversation as text", () => {
      const conv = createConversation("direct", [1, 2]);
      sendMessage(conv.id, 1, "John", "Hello");
      sendMessage(conv.id, 2, "Sarah", "Hi there");

      const text = exportConversationAsText(conv.id);
      expect(text).toContain("John");
      expect(text).toContain("Sarah");
      expect(text).toContain("Hello");
    });
  });
});

describe("Attendance Service", () => {
  describe("generateEventQRCode", () => {
    it("should generate QR code for event", () => {
      const qr = generateEventQRCode(1);
      expect(qr.eventId).toBe(1);
      expect(qr.code).toContain("EVENT_1");
      expect(qr.expiresAt).toBeInstanceOf(Date);
    });
  });

  describe("checkInMemberViaQR", () => {
    it("should check in member via QR code", () => {
      const qr = generateEventQRCode(1);
      const result = checkInMemberViaQR(qr.id, 1, "John Mwangi");

      expect(result.success).toBe(true);
      expect(result.record).not.toBeUndefined();
      expect(result.record?.status).toBe("present");
    });

    it("should prevent duplicate check-in", () => {
      const qr = generateEventQRCode(1);
      checkInMemberViaQR(qr.id, 1, "John Mwangi");
      const result = checkInMemberViaQR(qr.id, 1, "John Mwangi");

      expect(result.success).toBe(false);
      expect(result.message).toContain("already checked in");
    });
  });

  describe("checkOutMember", () => {
    it("should check out member", () => {
      const qr = generateEventQRCode(1);
      checkInMemberViaQR(qr.id, 1, "John Mwangi");

      const checkedOut = checkOutMember(1, 1);
      expect(checkedOut).toBe(true);

      const records = getEventAttendance(1);
      expect(records[0].checkOutTime).not.toBeUndefined();
    });
  });

  describe("markMemberPresent", () => {
    it("should mark member as present", () => {
      const record = markMemberPresent(1, 1, "John Mwangi");

      expect(record).not.toBeNull();
      expect(record?.status).toBe("present");
    });
  });

  describe("markMemberAbsent", () => {
    it("should mark member as absent", () => {
      const record = markMemberAbsent(1, 2, "Sarah Kariuki", "Sick");

      expect(record).not.toBeNull();
      expect(record?.status).toBe("absent");
      expect(record?.notes).toBe("Sick");
    });
  });

  describe("markMemberLate", () => {
    it("should mark member as late", () => {
      const record = markMemberLate(1, 3, "James Kipchoge");

      expect(record).not.toBeNull();
      expect(record?.status).toBe("late");
    });
  });

  describe("getEventAttendance", () => {
    it("should get all attendance records for event", () => {
      markMemberPresent(1, 1, "John");
      markMemberAbsent(1, 2, "Sarah");
      markMemberLate(1, 3, "James");

      const records = getEventAttendance(1);
      expect(records.length).toBe(3);
    });
  });

  describe("getMemberAttendanceHistory", () => {
    it("should get member attendance history", () => {
      markMemberPresent(1, 1, "John");
      markMemberPresent(2, 1, "John");
      markMemberAbsent(3, 1, "John");

      const history = getMemberAttendanceHistory(1);
      expect(history.length).toBe(3);
    });
  });

  describe("generateAttendanceReport", () => {
    it("should generate attendance report", () => {
      markMemberPresent(1, 1, "John");
      markMemberPresent(1, 2, "Sarah");
      markMemberAbsent(1, 3, "James");

      const report = generateAttendanceReport(1, "Youth Meeting", new Date(), 3);

      expect(report.totalPresent).toBe(2);
      expect(report.totalAbsent).toBe(1);
      expect(report.totalExpected).toBe(3);
      expect(report.attendanceRate).toBeGreaterThan(0);
    });
  });

  describe("exportAttendanceAsCSV", () => {
    it("should export attendance as CSV", () => {
      markMemberPresent(1, 1, "John");
      markMemberAbsent(1, 2, "Sarah");

      const csv = exportAttendanceAsCSV(1, "Youth Meeting");
      expect(csv).toContain("John");
      expect(csv).toContain("Sarah");
      expect(csv).toContain("present");
      expect(csv).toContain("absent");
    });
  });

  describe("getMemberAttendanceStats", () => {
    it("should calculate member attendance statistics", () => {
      markMemberPresent(1, 1, "John");
      markMemberPresent(2, 1, "John");
      markMemberAbsent(3, 1, "John");

      const stats = getMemberAttendanceStats(1);
      expect(stats.totalEvents).toBe(3);
      expect(stats.presentCount).toBe(2);
      expect(stats.absentCount).toBe(1);
      expect(stats.attendanceRate).toBe(66.67);
    });
  });
});
