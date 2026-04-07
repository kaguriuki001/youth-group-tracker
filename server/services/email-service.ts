/**
 * Email Notifications Service
 * Integrates with SendGrid for sending emails and document delivery
 */

import sgMail from "@sendgrid/mail";

export interface EmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string;
  attachments?: Array<{
    content: string;
    filename: string;
    type: string;
  }>;
}

export interface EmailTemplate {
  name: string;
  subject: string;
  html: string;
}

// Initialize SendGrid
const initializeSendGrid = () => {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) {
    console.warn("[Email] SendGrid API key not configured. Email notifications disabled.");
    return false;
  }
  sgMail.setApiKey(apiKey);
  return true;
};

/**
 * Send email using SendGrid
 */
export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  try {
    if (!initializeSendGrid()) {
      console.log("[Email] Skipping email send (not configured)");
      return false;
    }

    const message = {
      to: payload.to,
      from: payload.from || process.env.SENDGRID_FROM_EMAIL || "noreply@youthgroup.app",
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text || "",
      html: payload.html,
      attachments: payload.attachments,
    };

    await sgMail.send(message as any);
    console.log(`[Email] Email sent successfully to ${Array.isArray(payload.to) ? payload.to.join(", ") : payload.to}`);
    return true;
  } catch (error) {
    console.error("[Email] Error sending email:", error);
    return false;
  }
}

/**
 * Send meeting minutes via email
 */
export async function sendMinutesEmail(
  recipients: string[],
  minutesTitle: string,
  minutesContent: string,
  pdfBuffer?: Buffer
): Promise<boolean> {
  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Meeting Minutes: ${minutesTitle}</h2>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
          ${minutesContent}
        </div>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          This is an automated email from the Catholic Youth Group Tracker.
          Please do not reply to this email.
        </p>
      </div>
    `;

    const attachments = pdfBuffer
      ? [
          {
            content: pdfBuffer.toString("base64"),
            filename: `${minutesTitle.replace(/\s+/g, "_")}.pdf`,
            type: "application/pdf",
          },
        ]
      : undefined;

    return await sendEmail({
      to: recipients,
      subject: `Meeting Minutes: ${minutesTitle}`,
      html,
      attachments,
    });
  } catch (error) {
    console.error("[Email] Error sending minutes email:", error);
    return false;
  }
}

/**
 * Send financial report via email
 */
export async function sendFinancialReportEmail(
  recipients: string[],
  reportTitle: string,
  reportContent: string,
  pdfBuffer?: Buffer
): Promise<boolean> {
  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Financial Report: ${reportTitle}</h2>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
          ${reportContent}
        </div>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          This is a confidential financial report from the Catholic Youth Group Tracker.
          Please keep this information secure.
        </p>
      </div>
    `;

    const attachments = pdfBuffer
      ? [
          {
            content: pdfBuffer.toString("base64"),
            filename: `${reportTitle.replace(/\s+/g, "_")}.pdf`,
            type: "application/pdf",
          },
        ]
      : undefined;

    return await sendEmail({
      to: recipients,
      subject: `Financial Report: ${reportTitle}`,
      html,
      attachments,
    });
  } catch (error) {
    console.error("[Email] Error sending financial report email:", error);
    return false;
  }
}

/**
 * Send event notification email
 */
export async function sendEventNotificationEmail(
  recipients: string[],
  eventName: string,
  eventDate: Date,
  eventLocation: string,
  eventDescription: string
): Promise<boolean> {
  try {
    const formattedDate = eventDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Event Notification: ${eventName}</h2>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
          <p><strong>Date & Time:</strong> ${formattedDate}</p>
          <p><strong>Location:</strong> ${eventLocation}</p>
          <p><strong>Description:</strong></p>
          <p>${eventDescription}</p>
        </div>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          Please mark your calendar and make arrangements to attend.
        </p>
      </div>
    `;

    return await sendEmail({
      to: recipients,
      subject: `Event Notification: ${eventName}`,
      html,
    });
  } catch (error) {
    console.error("[Email] Error sending event notification email:", error);
    return false;
  }
}

/**
 * Send reminder email
 */
export async function sendReminderEmail(
  recipients: string[],
  reminderTitle: string,
  reminderMessage: string,
  actionUrl?: string
): Promise<boolean> {
  try {
    const actionButton = actionUrl
      ? `<p style="margin-top: 20px;"><a href="${actionUrl}" style="background-color: #007AFF; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Details</a></p>`
      : "";

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${reminderTitle}</h2>
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px;">
          <p>${reminderMessage}</p>
        </div>
        ${actionButton}
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          This is a reminder from the Catholic Youth Group Tracker.
        </p>
      </div>
    `;

    return await sendEmail({
      to: recipients,
      subject: reminderTitle,
      html,
    });
  } catch (error) {
    console.error("[Email] Error sending reminder email:", error);
    return false;
  }
}

/**
 * Send welcome email to new user
 */
export async function sendWelcomeEmail(
  email: string,
  name: string,
  loginUrl: string
): Promise<boolean> {
  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to Catholic Youth Group Tracker!</h2>
        <p>Dear ${name},</p>
        <p>Your account has been successfully created. You can now access the Catholic Youth Group Tracker.</p>
        <p style="margin-top: 20px;">
          <a href="${loginUrl}" style="background-color: #007AFF; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Login to Your Account</a>
        </p>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          If you did not create this account, please contact support immediately.
        </p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject: "Welcome to Catholic Youth Group Tracker",
      html,
    });
  } catch (error) {
    console.error("[Email] Error sending welcome email:", error);
    return false;
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
): Promise<boolean> {
  try {
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>We received a request to reset your password. Click the link below to proceed:</p>
        <p style="margin-top: 20px;">
          <a href="${resetUrl}" style="background-color: #007AFF; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
        </p>
        <p style="margin-top: 20px; color: #666; font-size: 12px;">
          This link expires in 24 hours. If you did not request this, please ignore this email.
        </p>
      </div>
    `;

    return await sendEmail({
      to: email,
      subject: "Password Reset Request",
      html,
    });
  } catch (error) {
    console.error("[Email] Error sending password reset email:", error);
    return false;
  }
}

console.log("[Email] Email service initialized");
