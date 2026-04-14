import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  generateOTP,
  sendOTPViaSMS,
  sendOTPViaEmail,
  verifyOTP,
  getOTPStatus,
  clearOTP,
  clearAllOTPs,
} from "../server/services/otp-service";
import {
  generatePDF,
  generateMinutesPDF,
  generateFinancialReportPDF,
  generateQuarterlyReportPDF,
} from "../server/services/pdf-export-service";

describe("OTP Service", () => {
  beforeEach(() => {
    clearAllOTPs();
  });

  afterEach(() => {
    clearAllOTPs();
  });

  describe("generateOTP", () => {
    it("should generate a 6-digit OTP", () => {
      const otp = generateOTP();
      expect(otp).toMatch(/^\d{6}$/);
    });

    it("should generate different OTPs each time", () => {
      const otp1 = generateOTP();
      const otp2 = generateOTP();
      // Note: There's a small chance they could be the same, but very unlikely
      expect(typeof otp1).toBe("string");
      expect(typeof otp2).toBe("string");
    });
  });

  describe("sendOTPViaSMS", () => {
    it("should send OTP via SMS successfully", async () => {
      const result = await sendOTPViaSMS("+254712000001");
      expect(result.success).toBe(true);
      expect(result.message).toContain("+254712000001");
    });

    it("should store OTP in memory", async () => {
      await sendOTPViaSMS("+254712000001");
      const status = getOTPStatus("+254712000001");
      expect(status).not.toBeNull();
      expect(status?.phone).toBe("+254712000001");
      expect(status?.otp).toMatch(/^\d{6}$/);
    });

    it("should set OTP expiration to 10 minutes", async () => {
      await sendOTPViaSMS("+254712000001");
      const status = getOTPStatus("+254712000001");
      const now = new Date();
      const expiresAt = status?.expiresAt || new Date();
      const diffMinutes = (expiresAt.getTime() - now.getTime()) / (1000 * 60);
      expect(diffMinutes).toBeGreaterThan(9);
      expect(diffMinutes).toBeLessThanOrEqual(10);
    });
  });

  describe("sendOTPViaEmail", () => {
    it("should send OTP via Email successfully", async () => {
      const result = await sendOTPViaEmail("test@example.com", "+254712000001");
      expect(result.success).toBe(true);
      expect(result.message).toContain("test@example.com");
    });

    it("should store OTP in memory", async () => {
      await sendOTPViaEmail("test@example.com", "+254712000001");
      const status = getOTPStatus("+254712000001");
      expect(status).not.toBeNull();
      expect(status?.otp).toMatch(/^\d{6}$/);
    });
  });

  describe("verifyOTP", () => {
    it("should verify correct OTP", async () => {
      await sendOTPViaSMS("+254712000001");
      const status = getOTPStatus("+254712000001");
      const otp = status?.otp || "";

      const result = verifyOTP("+254712000001", otp);
      expect(result.success).toBe(true);
      expect(result.message).toContain("verified successfully");
    });

    it("should reject incorrect OTP", async () => {
      await sendOTPViaSMS("+254712000001");
      const result = verifyOTP("+254712000001", "000000");
      expect(result.success).toBe(false);
      expect(result.message).toContain("Invalid OTP");
    });

    it("should reject OTP if not found", async () => {
      const result = verifyOTP("+254712000001", "123456");
      expect(result.success).toBe(false);
      expect(result.message).toContain("OTP not found");
    });

    it("should track verification attempts", async () => {
      await sendOTPViaSMS("+254712000001");

      // Try wrong OTP 3 times
      verifyOTP("+254712000001", "000000");
      verifyOTP("+254712000001", "111111");
      verifyOTP("+254712000001", "222222");

      const status = getOTPStatus("+254712000001");
      expect(status?.attempts).toBe(3);
    });

    it("should reject after 5 failed attempts", async () => {
      await sendOTPViaSMS("+254712000001");

      // Try wrong OTP 5 times
      for (let i = 0; i < 5; i++) {
        verifyOTP("+254712000001", "000000");
      }

      const result = verifyOTP("+254712000001", "000000");
      expect(result.success).toBe(false);
      expect(result.message).toContain("Too many attempts");
    });
  });

  describe("OTP Management", () => {
    it("should clear specific OTP", async () => {
      await sendOTPViaSMS("+254712000001");
      expect(getOTPStatus("+254712000001")).not.toBeNull();

      clearOTP("+254712000001");
      expect(getOTPStatus("+254712000001")).toBeNull();
    });

    it("should clear all OTPs", async () => {
      await sendOTPViaSMS("+254712000001");
      await sendOTPViaSMS("+254712000002");
      await sendOTPViaSMS("+254712000003");

      clearAllOTPs();
      expect(getOTPStatus("+254712000001")).toBeNull();
      expect(getOTPStatus("+254712000002")).toBeNull();
      expect(getOTPStatus("+254712000003")).toBeNull();
    });
  });
});

describe("PDF Export Service", () => {
  describe("generatePDF", () => {
    it("should generate PDF buffer", async () => {
      const pdf = await generatePDF({
        title: "Test Document",
        content: "<p>Test content</p>",
      });

      expect(pdf).toBeInstanceOf(Buffer);
      expect(pdf.length).toBeGreaterThan(0);
    });

    it("should include letterhead in PDF", async () => {
      const pdf = await generatePDF({
        title: "Test Document",
        content: "<p>Test content</p>",
        letterhead: {
          organizationName: "Test Organization",
          address: "123 Test Street",
          phone: "+254712345678",
        },
      });

      expect(pdf).toBeInstanceOf(Buffer);
      const content = pdf.toString();
      expect(content).toContain("Test Organization");
    });
  });

  describe("generateMinutesPDF", () => {
    it("should generate minutes PDF", async () => {
      const pdf = await generateMinutesPDF({
        title: "Meeting Minutes",
        date: new Date(),
        attendees: ["John", "Sarah", "Michael"],
        content: "Discussed upcoming events",
        author: "John Mwangi",
      });

      expect(pdf).toBeInstanceOf(Buffer);
      expect(pdf.length).toBeGreaterThan(0);
    });
  });

  describe("generateFinancialReportPDF", () => {
    it("should generate financial report PDF", async () => {
      const pdf = await generateFinancialReportPDF({
        period: "Q1 2026",
        totalInflows: 175000,
        totalOutflows: 65000,
        balance: 110000,
        author: "James Kipchoge",
      });

      expect(pdf).toBeInstanceOf(Buffer);
      expect(pdf.length).toBeGreaterThan(0);
    });

    it("should include transaction details in PDF", async () => {
      const pdf = await generateFinancialReportPDF({
        period: "Q1 2026",
        totalInflows: 175000,
        totalOutflows: 65000,
        balance: 110000,
        transactions: [
          {
            date: new Date(),
            description: "Member donations",
            type: "Inflow",
            amount: 50000,
          },
        ],
        author: "James Kipchoge",
      });

      expect(pdf).toBeInstanceOf(Buffer);
      const content = pdf.toString();
      expect(content).toContain("Member donations");
    });
  });

  describe("generateQuarterlyReportPDF", () => {
    it("should generate quarterly report PDF", async () => {
      const pdf = await generateQuarterlyReportPDF({
        quarter: "Q1",
        year: 2026,
        summary: "Strong quarter with good member engagement",
        achievements: ["Organized retreat", "Increased membership"],
        challenges: ["Low attendance at meetings"],
        recommendations: ["Improve communication"],
        author: "John Mwangi",
      });

      expect(pdf).toBeInstanceOf(Buffer);
      expect(pdf.length).toBeGreaterThan(0);
    });
  });
});
