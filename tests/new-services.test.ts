import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  sendNotification,
  sendReminderNotification,
  sendApprovalNotification,
  sendEventNotification,
  getUserNotifications,
  markNotificationAsRead,
  getUnreadCount,
  deleteNotification,
  clearAllNotifications,
} from "../server/services/notification-service";
import {
  searchMembers,
  getMemberById,
  getAllMembers,
  getMembersByRole,
  getActiveMembers,
  getMemberStatistics,
  exportMembersToCSV,
  getContactList,
} from "../server/services/member-directory-service";
import {
  convertToCSV,
  exportMembersCSV,
  exportFinancialTransactionsCSV,
  generateFinancialSummaryCSV,
  generateMembershipStatsCSV,
} from "../server/services/data-export-service";

describe("Notification Service", () => {
  beforeEach(() => {
    clearAllNotifications(1);
  });

  describe("sendNotification", () => {
    it("should send notification successfully", async () => {
      const result = await sendNotification(1, {
        title: "Test Notification",
        body: "This is a test",
        type: "system",
      });

      expect(result.success).toBe(true);
    });

    it("should send reminder notification", async () => {
      const result = await sendReminderNotification(1, "Meeting Reminder", "Meeting starts in 30 minutes");
      expect(result.success).toBe(true);
    });

    it("should send approval notification", async () => {
      const result = await sendApprovalNotification(1, "Minutes", 123, "requires approval");
      expect(result.success).toBe(true);
    });

    it("should send event notification", async () => {
      const result = await sendEventNotification(1, "Youth Retreat", new Date());
      expect(result.success).toBe(true);
    });
  });

  describe("getUserNotifications", () => {
    it("should retrieve user notifications", async () => {
      const userId = 999;
      await sendNotification(userId, { title: "Test 1", body: "Body 1", type: "system" });
      await sendNotification(userId, { title: "Test 2", body: "Body 2", type: "system" });

      const notifications = getUserNotifications(userId);
      expect(notifications.length).toBeGreaterThanOrEqual(2);
      const testNotifs = notifications.filter((n) => n.title.startsWith("Test"));
      // Check that both notifications are present
      expect(testNotifs.map((n) => n.title)).toContain("Test 1");
      expect(testNotifs.map((n) => n.title)).toContain("Test 2");
    });

    it("should respect limit parameter", async () => {
      for (let i = 0; i < 10; i++) {
        await sendNotification(1, { title: `Test ${i}`, body: `Body ${i}`, type: "system" });
      }

      const notifications = getUserNotifications(1, 5);
      expect(notifications.length).toBe(5);
    });
  });

  describe("markNotificationAsRead", () => {
    it("should mark notification as read", async () => {
      await sendNotification(1, { title: "Test", body: "Body", type: "system" });
      const notifications = getUserNotifications(1);
      const notificationId = notifications[0].id;

      markNotificationAsRead(1, notificationId);
      const updated = getUserNotifications(1);
      expect(updated[0].read).toBe(true);
    });
  });

  describe("getUnreadCount", () => {
    it("should count unread notifications", async () => {
      await sendNotification(1, { title: "Test 1", body: "Body 1", type: "system" });
      await sendNotification(1, { title: "Test 2", body: "Body 2", type: "system" });

      let count = getUnreadCount(1);
      expect(count).toBe(2);

      const notifications = getUserNotifications(1);
      markNotificationAsRead(1, notifications[0].id);

      count = getUnreadCount(1);
      expect(count).toBe(1);
    });
  });
});

describe("Member Directory Service", () => {
  describe("searchMembers", () => {
    it("should search members by name", () => {
      const results = searchMembers({ query: "John" });
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name).toContain("John");
    });

    it("should search members by email", () => {
      const results = searchMembers({ query: "sarah" });
      expect(results.length).toBeGreaterThan(0);
    });

    it("should search members by phone", () => {
      const results = searchMembers({ query: "+254712000004" });
      expect(results.length).toBeGreaterThan(0);
    });

    it("should filter members by role", () => {
      const results = searchMembers({ role: "Moderator" });
      expect(results.length).toBeGreaterThan(0);
      expect(results.every((m) => m.role === "Moderator")).toBe(true);
    });

    it("should filter members by status", () => {
      const results = searchMembers({ status: "active" });
      expect(results.every((m) => m.status === "active")).toBe(true);
    });
  });

  describe("getMemberById", () => {
    it("should get member by ID", () => {
      const member = getMemberById(1);
      expect(member).not.toBeNull();
      expect(member?.id).toBe(1);
    });

    it("should return null for non-existent member", () => {
      const member = getMemberById(999);
      expect(member).toBeNull();
    });
  });

  describe("getAllMembers", () => {
    it("should get all members", () => {
      const members = getAllMembers();
      expect(members.length).toBeGreaterThan(0);
    });

    it("should respect limit parameter", () => {
      const members = getAllMembers(2);
      expect(members.length).toBeLessThanOrEqual(2);
    });
  });

  describe("getMembersByRole", () => {
    it("should get members by role", () => {
      const members = getMembersByRole("Secretary");
      expect(members.every((m) => m.role === "Secretary")).toBe(true);
    });
  });

  describe("getActiveMembers", () => {
    it("should get active members only", () => {
      const members = getActiveMembers();
      expect(members.every((m) => m.status === "active")).toBe(true);
    });
  });

  describe("getMemberStatistics", () => {
    it("should calculate member statistics", () => {
      const stats = getMemberStatistics();
      expect(stats.total).toBeGreaterThan(0);
      expect(stats.active).toBeGreaterThanOrEqual(0);
      expect(stats.byRole).toBeDefined();
      expect(stats.byGender).toBeDefined();
    });
  });

  describe("exportMembersToCSV", () => {
    it("should export members to CSV", () => {
      const members = getAllMembers();
      const csv = exportMembersToCSV(members);
      expect(csv).toContain("ID");
      expect(csv).toContain("Name");
      expect(csv).toContain("Email");
    });
  });

  describe("getContactList", () => {
    it("should get contact list for messaging", () => {
      const contacts = getContactList({ role: "Member" });
      expect(contacts.length).toBeGreaterThan(0);
      expect(contacts[0]).toHaveProperty("name");
      expect(contacts[0]).toHaveProperty("email");
      expect(contacts[0]).toHaveProperty("phone");
    });
  });
});

describe("Data Export Service", () => {
  describe("convertToCSV", () => {
    it("should convert data to CSV format", () => {
      const data = [
        { id: 1, name: "John", email: "john@example.com" },
        { id: 2, name: "Sarah", email: "sarah@example.com" },
      ];

      const csv = convertToCSV(data);
      expect(csv).toContain("id");
      expect(csv).toContain("name");
      expect(csv).toContain("John");
      expect(csv).toContain("Sarah");
    });

    it("should handle custom headers", () => {
      const data = [{ id: 1, name: "John" }];
      const csv = convertToCSV(data, ["ID", "Name"]);
      expect(csv).toContain("ID");
      expect(csv).toContain("Name");
    });
  });

  describe("exportMembersCSV", () => {
    it("should export members to CSV", () => {
      const members = getAllMembers();
      const csv = exportMembersCSV(members);
      expect(csv).toContain("ID");
      expect(csv).toContain("Name");
      expect(csv).toContain("Email");
      expect(csv).toContain("Phone");
    });
  });

  describe("exportFinancialTransactionsCSV", () => {
    it("should export financial transactions to CSV", () => {
      const transactions = [
        {
          date: new Date(),
          description: "Donation",
          category: "Income",
          type: "Inflow",
          amount: 5000,
          status: "Approved",
        },
      ];

      const csv = exportFinancialTransactionsCSV(transactions);
      expect(csv).toContain("Date");
      expect(csv).toContain("Description");
      expect(csv).toContain("Donation");
    });
  });

  describe("generateFinancialSummaryCSV", () => {
    it("should generate financial summary", () => {
      const summary = {
        period: "Q1 2026",
        totalInflows: 100000,
        totalOutflows: 50000,
        balance: 50000,
        categories: [
          { category: "Donations", amount: 60000 },
          { category: "Events", amount: 40000 },
        ],
      };

      const csv = generateFinancialSummaryCSV(summary);
      expect(csv).toContain("Q1 2026");
      expect(csv).toContain("100000");
      expect(csv).toContain("Donations");
    });
  });

  describe("generateMembershipStatsCSV", () => {
    it("should generate membership statistics", () => {
      const stats = {
        total: 50,
        active: 45,
        inactive: 3,
        suspended: 2,
        byRole: { Moderator: 1, Secretary: 1, Member: 48 },
        byGender: { Male: 30, Female: 20 },
      };

      const csv = generateMembershipStatsCSV(stats);
      expect(csv).toContain("50");
      expect(csv).toContain("Moderator");
      expect(csv).toContain("Male");
    });
  });
});
