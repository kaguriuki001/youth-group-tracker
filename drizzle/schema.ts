import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
  date,
  json,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with youth group specific fields.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Parish - Root organization unit
 */
export const parishes = mysqlTable("parishes", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  archdiocese: varchar("archdiocese", { length: 255 }).notNull().default("Archdiocese of Nairobi"),
  location: varchar("location", { length: 255 }),
  priest: varchar("priest", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Parish = typeof parishes.$inferSelect;
export type InsertParish = typeof parishes.$inferInsert;

/**
 * Outstation - Sub-organization under Parish
 */
export const outstations = mysqlTable("outstations", {
  id: int("id").autoincrement().primaryKey(),
  parishId: int("parishId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  contact: varchar("contact", { length: 255 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Outstation = typeof outstations.$inferSelect;
export type InsertOutstation = typeof outstations.$inferInsert;

/**
 * Youth Group Member
 */
export const members = mysqlTable("members", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  userId: int("userId"),
  firstName: varchar("firstName", { length: 255 }).notNull(),
  lastName: varchar("lastName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 20 }),
  dateOfBirth: date("dateOfBirth"),
  address: text("address"),
  photoUrl: varchar("photoUrl", { length: 500 }),
  emergencyContact: varchar("emergencyContact", { length: 255 }),
  emergencyPhone: varchar("emergencyPhone", { length: 20 }),
  joinDate: date("joinDate").notNull(),
  status: mysqlEnum("status", ["active", "inactive", "suspended"]).default("active").notNull(),
  photoConsent: boolean("photoConsent").default(false).notNull(),
  dataConsent: boolean("dataConsent").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Member = typeof members.$inferSelect;
export type InsertMember = typeof members.$inferInsert;

/**
 * Youth Group Roles (Patron Priest, Patron, Matron, Moderator, etc.)
 */
export const groupRoles = mysqlTable("groupRoles", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", [
    "patron_priest",
    "patron",
    "matron",
    "moderator",
    "vice_moderator",
    "secretary",
    "vice_secretary",
    "treasurer",
    "organising_secretary",
    "liturgist",
    "member",
  ]).notNull(),
  assignedBy: int("assignedBy"),
  approvedBy: int("approvedBy"),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  assignedDate: timestamp("assignedDate").defaultNow().notNull(),
  approvalDate: timestamp("approvalDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type GroupRole = typeof groupRoles.$inferSelect;
export type InsertGroupRole = typeof groupRoles.$inferInsert;

/**
 * Committee
 */
export const committees = mysqlTable("committees", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  headId: int("headId").notNull(),
  type: mysqlEnum("type", [
    "leadership",
    "capacity_building",
    "risk_audit",
    "events_planning",
    "spiritual_growth",
  ]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Committee = typeof committees.$inferSelect;
export type InsertCommittee = typeof committees.$inferInsert;

/**
 * Committee Members
 */
export const committeeMembers = mysqlTable("committeeMembers", {
  id: int("id").autoincrement().primaryKey(),
  committeeId: int("committeeId").notNull(),
  userId: int("userId").notNull(),
  position: varchar("position", { length: 255 }),
  joinedDate: timestamp("joinedDate").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CommitteeMember = typeof committeeMembers.$inferSelect;
export type InsertCommitteeMember = typeof committeeMembers.$inferInsert;

/**
 * Minutes - Meeting minutes with auto-formatting
 */
export const minutes = mysqlTable("minutes", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  committeeId: int("committeeId"),
  createdBy: int("createdBy").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  meetingDate: date("meetingDate").notNull(),
  attendees: json("attendees").$type<string[]>().notNull(),
  agenda: longtext("agenda").notNull(),
  decisions: longtext("decisions"),
  actionItems: json("actionItems").$type<Array<{ item: string; owner: string; dueDate: string }>>(),
  approvedBy: int("approvedBy"),
  approvalStatus: mysqlEnum("approvalStatus", ["draft", "pending", "approved", "rejected"]).default("draft").notNull(),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Minutes = typeof minutes.$inferSelect;
export type InsertMinutes = typeof minutes.$inferInsert;

/**
 * Event
 */
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  committeeId: int("committeeId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  eventDate: date("eventDate").notNull(),
  startTime: varchar("startTime", { length: 10 }),
  endTime: varchar("endTime", { length: 10 }),
  location: varchar("location", { length: 255 }),
  eventType: mysqlEnum("eventType", [
    "meeting",
    "retreat",
    "training",
    "spiritual_growth",
    "social",
    "fundraiser",
  ]).notNull(),
  createdBy: int("createdBy").notNull(),
  approvedBy: int("approvedBy"),
  approvalStatus: mysqlEnum("approvalStatus", ["planning", "approved", "confirmed", "completed", "cancelled"]).default("planning").notNull(),
  researchNotes: text("researchNotes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

/**
 * Event Participants
 */
export const eventParticipants = mysqlTable("eventParticipants", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull(),
  userId: int("userId").notNull(),
  status: mysqlEnum("status", ["invited", "confirmed", "attended", "absent", "cancelled"]).default("invited").notNull(),
  role: varchar("role", { length: 255 }),
  registeredAt: timestamp("registeredAt").defaultNow().notNull(),
});

export type EventParticipant = typeof eventParticipants.$inferSelect;
export type InsertEventParticipant = typeof eventParticipants.$inferInsert;

/**
 * Capacity Building Session
 */
export const capacityBuildingSessions = mysqlTable("capacityBuildingSessions", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  committeeId: int("committeeId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  topic: varchar("topic", { length: 255 }).notNull(),
  facilitator: varchar("facilitator", { length: 255 }),
  sessionDate: date("sessionDate").notNull(),
  startTime: varchar("startTime", { length: 10 }),
  endTime: varchar("endTime", { length: 10 }),
  location: varchar("location", { length: 255 }),
  criteria: json("criteria").$type<string[]>(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CapacityBuildingSession = typeof capacityBuildingSessions.$inferSelect;
export type InsertCapacityBuildingSession = typeof capacityBuildingSessions.$inferInsert;

/**
 * Capacity Building Attendance
 */
export const capacityBuildingAttendance = mysqlTable("capacityBuildingAttendance", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  userId: int("userId").notNull(),
  attended: boolean("attended").default(false).notNull(),
  feedback: text("feedback"),
  registeredAt: timestamp("registeredAt").defaultNow().notNull(),
});

export type CapacityBuildingAttendance = typeof capacityBuildingAttendance.$inferSelect;
export type InsertCapacityBuildingAttendance = typeof capacityBuildingAttendance.$inferInsert;

/**
 * Spiritual Growth Activity
 */
export const spiritualGrowthActivities = mysqlTable("spiritualGrowthActivities", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  committeeId: int("committeeId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  activityType: mysqlEnum("activityType", ["retreat", "prayer_session", "bible_study", "mass", "pilgrimage"]).notNull(),
  theme: varchar("theme", { length: 255 }),
  activityDate: date("activityDate").notNull(),
  startTime: varchar("startTime", { length: 10 }),
  endTime: varchar("endTime", { length: 10 }),
  location: varchar("location", { length: 255 }),
  plannedBy: int("plannedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SpiritualGrowthActivity = typeof spiritualGrowthActivities.$inferSelect;
export type InsertSpiritualGrowthActivity = typeof spiritualGrowthActivities.$inferInsert;

/**
 * Notepad - Personal notes for users
 */
export const notepads = mysqlTable("notepads", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  outstationId: int("outstationId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: longtext("content").notNull(),
  category: varchar("category", { length: 100 }),
  archived: boolean("archived").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Notepad = typeof notepads.$inferSelect;
export type InsertNotepad = typeof notepads.$inferInsert;

/**
 * Financial Transaction
 */
export const financialTransactions = mysqlTable("financialTransactions", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  transactionType: mysqlEnum("transactionType", ["income", "expense"]).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  description: varchar("description", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }),
  transactionDate: date("transactionDate").notNull(),
  createdBy: int("createdBy").notNull(),
  approvedBy: int("approvedBy"),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  receipt: varchar("receipt", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialTransaction = typeof financialTransactions.$inferSelect;
export type InsertFinancialTransaction = typeof financialTransactions.$inferInsert;

/**
 * Quarterly Report
 */
export const quarterlyReports = mysqlTable("quarterlyReports", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  quarter: varchar("quarter", { length: 10 }).notNull(),
  year: int("year").notNull(),
  createdBy: int("createdBy").notNull(),
  content: longtext("content").notNull(),
  metrics: json("metrics").$type<Record<string, number>>(),
  status: mysqlEnum("status", ["draft", "submitted", "approved"]).default("draft").notNull(),
  submittedAt: timestamp("submittedAt"),
  approvedAt: timestamp("approvedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type QuarterlyReport = typeof quarterlyReports.$inferSelect;
export type InsertQuarterlyReport = typeof quarterlyReports.$inferInsert;

/**
 * Approval Workflow - Track all approvals across the system
 */
export const approvalWorkflows = mysqlTable("approvalWorkflows", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  entityType: mysqlEnum("entityType", [
    "role_assignment",
    "minutes",
    "event",
    "financial_transaction",
    "quarterly_report",
  ]).notNull(),
  entityId: int("entityId").notNull(),
  requestedBy: int("requestedBy").notNull(),
  approverRole: varchar("approverRole", { length: 100 }).notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  comments: text("comments"),
  requestedAt: timestamp("requestedAt").defaultNow().notNull(),
  respondedAt: timestamp("respondedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ApprovalWorkflow = typeof approvalWorkflows.$inferSelect;
export type InsertApprovalWorkflow = typeof approvalWorkflows.$inferInsert;

/**
 * Audit Log - Track all sensitive operations
 */
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 255 }).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: int("entityId"),
  changes: json("changes").$type<Record<string, any>>(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * Sync Queue - Track offline changes for synchronization
 */
export const syncQueue = mysqlTable("syncQueue", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  outstationId: int("outstationId").notNull(),
  operation: mysqlEnum("operation", ["create", "update", "delete"]).notNull(),
  entityType: varchar("entityType", { length: 100 }).notNull(),
  entityId: int("entityId"),
  data: json("data").$type<Record<string, any>>(),
  status: mysqlEnum("status", ["pending", "synced", "failed"]).default("pending").notNull(),
  retryCount: int("retryCount").default(0).notNull(),
  lastError: text("lastError"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  syncedAt: timestamp("syncedAt"),
});

export type SyncQueueItem = typeof syncQueue.$inferSelect;
export type InsertSyncQueueItem = typeof syncQueue.$inferInsert;

/**
 * Reminders - Secretary sends reminders to youth members
 */
export const reminders = mysqlTable("reminders", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  createdBy: int("createdBy").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: longtext("message").notNull(),
  reminderType: mysqlEnum("reminderType", [
    "meeting",
    "event",
    "fundraiser",
    "training",
    "announcement",
    "general",
  ]).notNull(),
  scheduledDate: timestamp("scheduledDate"),
  sentAt: timestamp("sentAt"),
  status: mysqlEnum("status", ["draft", "scheduled", "sent", "failed"]).default("draft").notNull(),
  recipientCount: int("recipientCount").default(0),
  successCount: int("successCount").default(0),
  failureCount: int("failureCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Reminder = typeof reminders.$inferSelect;
export type InsertReminder = typeof reminders.$inferInsert;

/**
 * Reminder Recipients - Track who received reminders and opt-out status
 */
export const reminderRecipients = mysqlTable("reminderRecipients", {
  id: int("id").autoincrement().primaryKey(),
  reminderId: int("reminderId").notNull(),
  memberId: int("memberId").notNull(),
  sentAt: timestamp("sentAt"),
  status: mysqlEnum("status", ["pending", "sent", "failed", "bounced"]).default("pending").notNull(),
  optedOut: boolean("optedOut").default(false).notNull(),
  optOutDate: timestamp("optOutDate"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ReminderRecipient = typeof reminderRecipients.$inferSelect;
export type InsertReminderRecipient = typeof reminderRecipients.$inferInsert;

/**
 * Member Reminder Preferences - Control reminder opt-in/opt-out per member
 */
export const memberReminderPreferences = mysqlTable("memberReminderPreferences", {
  id: int("id").autoincrement().primaryKey(),
  memberId: int("memberId").notNull(),
  outstationId: int("outstationId").notNull(),
  receiveReminders: boolean("receiveReminders").default(true).notNull(),
  receiveEmails: boolean("receiveEmails").default(true).notNull(),
  receiveSMS: boolean("receiveSMS").default(false).notNull(),
  unsubscribedAt: timestamp("unsubscribedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MemberReminderPreference = typeof memberReminderPreferences.$inferSelect;
export type InsertMemberReminderPreference = typeof memberReminderPreferences.$inferInsert;

/**
 * Financial Committee - Manages financial oversight and access control
 */
export const financialCommittees = mysqlTable("financialCommittees", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  committeeId: int("committeeId").notNull(),
  treasurerId: int("treasurerId").notNull(),
  name: varchar("name", { length: 255 }).notNull().default("Financial Committee"),
  description: text("description"),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialCommittee = typeof financialCommittees.$inferSelect;
export type InsertFinancialCommittee = typeof financialCommittees.$inferInsert;

/**
 * Financial Committee Members - Track who has access to financial data
 */
export const financialCommitteeMembers = mysqlTable("financialCommitteeMembers", {
  id: int("id").autoincrement().primaryKey(),
  financialCommitteeId: int("financialCommitteeId").notNull(),
  userId: int("userId").notNull(),
  role: mysqlEnum("role", ["member", "head", "treasurer", "auditor"]).notNull(),
  accessLevel: mysqlEnum("accessLevel", ["view", "edit", "approve", "admin"]).notNull(),
  addedBy: int("addedBy").notNull(),
  addedDate: timestamp("addedDate").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FinancialCommitteeMember = typeof financialCommitteeMembers.$inferSelect;
export type InsertFinancialCommitteeMember = typeof financialCommitteeMembers.$inferInsert;

/**
 * Financial Inflows - Income sources (donations, grants, fundraising)
 */
export const financialInflows = mysqlTable("financialInflows", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  financialCommitteeId: int("financialCommitteeId"),
  source: varchar("source", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  transactionDate: date("transactionDate").notNull(),
  receiptUrl: varchar("receiptUrl", { length: 500 }),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  approvalDate: timestamp("approvalDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialInflow = typeof financialInflows.$inferSelect;
export type InsertFinancialInflow = typeof financialInflows.$inferInsert;

/**
 * Financial Outflows - Expenses and payments
 */
export const financialOutflows = mysqlTable("financialOutflows", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  financialCommitteeId: int("financialCommitteeId"),
  payeeName: varchar("payeeName", { length: 255 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description"),
  transactionDate: date("transactionDate").notNull(),
  receiptUrl: varchar("receiptUrl", { length: 500 }),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  approvalDate: timestamp("approvalDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FinancialOutflow = typeof financialOutflows.$inferSelect;
export type InsertFinancialOutflow = typeof financialOutflows.$inferInsert;

/**
 * Financial Reconciliation - Monthly/quarterly reconciliation records
 */
export const financialReconciliations = mysqlTable("financialReconciliations", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  financialCommitteeId: int("financialCommitteeId"),
  period: varchar("period", { length: 50 }).notNull(),
  startDate: date("startDate").notNull(),
  endDate: date("endDate").notNull(),
  totalInflows: decimal("totalInflows", { precision: 12, scale: 2 }).notNull(),
  totalOutflows: decimal("totalOutflows", { precision: 12, scale: 2 }).notNull(),
  balance: decimal("balance", { precision: 12, scale: 2 }).notNull(),
  notes: text("notes"),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  approvedBy: int("approvedBy"),
  approvalDate: timestamp("approvalDate"),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FinancialReconciliation = typeof financialReconciliations.$inferSelect;
export type InsertFinancialReconciliation = typeof financialReconciliations.$inferInsert;

/**
 * Letterhead - Organization letterhead for documents (logo, name, address, contact)
 * Managed by Secretary or Moderator
 */
export const letterheads = mysqlTable("letterheads", {
  id: int("id").autoincrement().primaryKey(),
  outstationId: int("outstationId").notNull(),
  organizationName: varchar("organizationName", { length: 255 }).notNull(),
  organizationSubtitle: varchar("organizationSubtitle", { length: 255 }),
  logoUrl: varchar("logoUrl", { length: 500 }),
  address: text("address"),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 255 }),
  footerText: text("footerText"),
  isActive: boolean("isActive").default(true).notNull(),
  createdBy: int("createdBy").notNull(),
  updatedBy: int("updatedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Letterhead = typeof letterheads.$inferSelect;
export type InsertLetterhead = typeof letterheads.$inferInsert;
