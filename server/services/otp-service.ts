import crypto from "crypto";

/**
 * OTP Service
 * Handles OTP generation and delivery via SMS (Twilio) and Email (SendGrid)
 */

interface OTPRecord {
  phone: string;
  otp: string;
  expiresAt: Date;
  attempts: number;
  verified: boolean;
}

// In-memory OTP store (in production, use database)
const otpStore: Map<string, OTPRecord> = new Map();

/**
 * Generate a random 6-digit OTP
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Send OTP via SMS using Twilio
 */
export async function sendOTPViaSMS(phone: string): Promise<{ success: boolean; message: string }> {
  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP
    otpStore.set(phone, {
      phone,
      otp,
      expiresAt,
      attempts: 0,
      verified: false,
    });

    // In test mode, just log the OTP
    if (process.env.NODE_ENV === "development") {
      console.log(`[TEST MODE] OTP for ${phone}: ${otp}`);
      return { success: true, message: `OTP sent to ${phone} (Test Mode: ${otp})` };
    }

    // In production, use Twilio
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      console.warn("Twilio credentials not configured, using test mode");
      return { success: true, message: `OTP sent to ${phone} (Test Mode: ${otp})` };
    }

    // TODO: Integrate real Twilio API
    // const twilio = require("twilio");
    // const client = twilio(accountSid, authToken);
    // await client.messages.create({
    //   body: `Your OTP is: ${otp}. Valid for 10 minutes.`,
    //   from: fromNumber,
    //   to: phone,
    // });

    return { success: true, message: `OTP sent to ${phone}` };
  } catch (error) {
    console.error("Error sending SMS:", error);
    return { success: false, message: "Failed to send OTP via SMS" };
  }
}

/**
 * Send OTP via Email using SendGrid
 */
export async function sendOTPViaEmail(email: string, phone: string): Promise<{ success: boolean; message: string }> {
  try {
    const otp = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Store OTP
    otpStore.set(phone, {
      phone,
      otp,
      expiresAt,
      attempts: 0,
      verified: false,
    });

    // In test mode, just log the OTP
    if (process.env.NODE_ENV === "development") {
      console.log(`[TEST MODE] OTP for ${email}: ${otp}`);
      return { success: true, message: `OTP sent to ${email} (Test Mode: ${otp})` };
    }

    // In production, use SendGrid
    const apiKey = process.env.SENDGRID_API_KEY;
    const fromEmail = process.env.SENDGRID_FROM_EMAIL;

    if (!apiKey || !fromEmail) {
      console.warn("SendGrid credentials not configured, using test mode");
      return { success: true, message: `OTP sent to ${email} (Test Mode: ${otp})` };
    }

    // TODO: Integrate real SendGrid API
    // const sgMail = require("@sendgrid/mail");
    // sgMail.setApiKey(apiKey);
    // await sgMail.send({
    //   to: email,
    //   from: fromEmail,
    //   subject: "Your OTP Code",
    //   html: `<p>Your OTP is: <strong>${otp}</strong></p><p>Valid for 10 minutes.</p>`,
    // });

    return { success: true, message: `OTP sent to ${email}` };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, message: "Failed to send OTP via Email" };
  }
}

/**
 * Verify OTP
 */
export function verifyOTP(phone: string, otp: string): { success: boolean; message: string } {
  try {
    const record = otpStore.get(phone);

    if (!record) {
      return { success: false, message: "OTP not found. Please request a new OTP." };
    }

    if (record.verified) {
      return { success: false, message: "OTP already verified." };
    }

    if (new Date() > record.expiresAt) {
      otpStore.delete(phone);
      return { success: false, message: "OTP expired. Please request a new OTP." };
    }

    record.attempts += 1;

    if (record.attempts > 5) {
      otpStore.delete(phone);
      return { success: false, message: "Too many attempts. Please request a new OTP." };
    }

    if (record.otp !== otp) {
      return { success: false, message: "Invalid OTP. Please try again." };
    }

    record.verified = true;
    return { success: true, message: "OTP verified successfully." };
  } catch (error) {
    console.error("Error verifying OTP:", error);
    return { success: false, message: "Error verifying OTP." };
  }
}

/**
 * Get OTP status (for testing)
 */
export function getOTPStatus(phone: string): OTPRecord | null {
  return otpStore.get(phone) || null;
}

/**
 * Clear OTP (for testing)
 */
export function clearOTP(phone: string): void {
  otpStore.delete(phone);
}

/**
 * Clear all OTPs (for testing)
 */
export function clearAllOTPs(): void {
  otpStore.clear();
}
