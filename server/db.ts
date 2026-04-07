import { eq, and, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  parishes,
  outstations,
  members,
  groupRoles,
  committees,
  committeeMembers,
  minutes,
  events,
  eventParticipants,
  capacityBuildingSessions,
  capacityBuildingAttendance,
  spiritualGrowthActivities,
  notepads,
  financialTransactions,
  quarterlyReports,
  approvalWorkflows,
  auditLogs,
  syncQueue,
  type Parish,
  type Outstation,
  type Member,
  type GroupRole,
  type Committee,
  type Minutes,
  type Event,
  type CapacityBuildingSession,
  type SpiritualGrowthActivity,
  type Notepad,
  type FinancialTransaction,
  type QuarterlyReport,
  type ApprovalWorkflow,
  type AuditLog,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "phone", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// PARISH & OUTSTATION MANAGEMENT
// ============================================================================

export async function getParishes() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(parishes);
}

export async function getParishById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(parishes).where(eq(parishes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createParish(data: Omit<Parish, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(parishes).values(data);
  return true;
}

export async function getOutstationsByParish(parishId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(outstations).where(eq(outstations.parishId, parishId));
}

export async function getOutstationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(outstations).where(eq(outstations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOutstation(data: Omit<Outstation, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(outstations).values(data);
  return true;
}

// ============================================================================
// MEMBER MANAGEMENT
// ============================================================================

export async function getMembersByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(members).where(eq(members.outstationId, outstationId));
}

export async function getMemberById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(members).where(eq(members.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMember(data: Omit<Member, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(members).values(data);
  return true;
}

export async function updateMember(id: number, data: Partial<Omit<Member, "id" | "createdAt" | "updatedAt">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(members).set(data).where(eq(members.id, id));
}

// ============================================================================
// GROUP ROLE MANAGEMENT
// ============================================================================

export async function getUserRolesInOutstation(userId: number, outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(groupRoles)
    .where(and(eq(groupRoles.userId, userId), eq(groupRoles.outstationId, outstationId)));
}

export async function getOutstationRoles(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(groupRoles).where(eq(groupRoles.outstationId, outstationId));
}

export async function assignRole(data: Omit<GroupRole, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(groupRoles).values(data);
  return true;
}

export async function updateRoleApproval(id: number, approvedBy: number, status: "approved" | "rejected") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(groupRoles)
    .set({
      approvalStatus: status,
      approvedBy,
      updatedAt: new Date(),
    })
    .where(eq(groupRoles.id, id));
}

// ============================================================================
// COMMITTEE MANAGEMENT
// ============================================================================

export async function getCommitteesByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(committees).where(eq(committees.outstationId, outstationId));
}

export async function getCommitteeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(committees).where(eq(committees.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCommittee(data: Omit<Committee, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(committees).values(data);
  return true;
}

export async function getCommitteeMembersById(committeeId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(committeeMembers).where(eq(committeeMembers.committeeId, committeeId));
}

// ============================================================================
// MINUTES MANAGEMENT
// ============================================================================

export async function getMinutesByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(minutes).where(eq(minutes.outstationId, outstationId));
}

export async function getMinutesById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(minutes).where(eq(minutes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMinutes(data: Omit<Minutes, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(minutes).values(data);
  return true;
}

export async function updateMinutes(id: number, data: Partial<Omit<Minutes, "id" | "createdAt" | "updatedAt">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(minutes).set(data).where(eq(minutes.id, id));
}

// ============================================================================
// EVENT MANAGEMENT
// ============================================================================

export async function getEventsByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(events).where(eq(events.outstationId, outstationId));
}

export async function getEventById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(events).where(eq(events.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createEvent(data: Omit<Event, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(events).values(data);
  return true;
}

export async function updateEvent(id: number, data: Partial<Omit<Event, "id" | "createdAt" | "updatedAt">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(events).set(data).where(eq(events.id, id));
}

// ============================================================================
// CAPACITY BUILDING MANAGEMENT
// ============================================================================

export async function getCapacityBuildingSessionsByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(capacityBuildingSessions).where(eq(capacityBuildingSessions.outstationId, outstationId));
}

export async function getCapacityBuildingSessionById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(capacityBuildingSessions)
    .where(eq(capacityBuildingSessions.id, id))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCapacityBuildingSession(
  data: Omit<CapacityBuildingSession, "id" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(capacityBuildingSessions).values(data);
  return true;
}

// ============================================================================
// SPIRITUAL GROWTH MANAGEMENT
// ============================================================================

export async function getSpiritualGrowthActivitiesByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(spiritualGrowthActivities).where(eq(spiritualGrowthActivities.outstationId, outstationId));
}

export async function createSpiritualGrowthActivity(
  data: Omit<SpiritualGrowthActivity, "id" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(spiritualGrowthActivities).values(data);
  return true;
}

// ============================================================================
// NOTEPAD MANAGEMENT
// ============================================================================

export async function getNotepadsByUser(userId: number, outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(notepads)
    .where(and(eq(notepads.userId, userId), eq(notepads.outstationId, outstationId)));
}

export async function getNotepadById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(notepads).where(eq(notepads.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createNotepad(data: Omit<Notepad, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(notepads).values(data);
  return true;
}

export async function updateNotepad(id: number, data: Partial<Omit<Notepad, "id" | "createdAt" | "updatedAt">>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(notepads).set(data).where(eq(notepads.id, id));
}

// ============================================================================
// FINANCIAL MANAGEMENT
// ============================================================================

export async function getFinancialTransactionsByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(financialTransactions).where(eq(financialTransactions.outstationId, outstationId));
}

export async function createFinancialTransaction(
  data: Omit<FinancialTransaction, "id" | "createdAt" | "updatedAt">
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(financialTransactions).values(data);
  return true;
}

// ============================================================================
// QUARTERLY REPORTS
// ============================================================================

export async function getQuarterlyReportsByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(quarterlyReports).where(eq(quarterlyReports.outstationId, outstationId));
}

export async function createQuarterlyReport(data: Omit<QuarterlyReport, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(quarterlyReports).values(data);
  return true;
}

// ============================================================================
// APPROVAL WORKFLOWS
// ============================================================================

export async function getPendingApprovalsForOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(approvalWorkflows)
    .where(and(eq(approvalWorkflows.outstationId, outstationId), eq(approvalWorkflows.status, "pending")));
}

export async function createApprovalWorkflow(data: Omit<ApprovalWorkflow, "id" | "createdAt" | "updatedAt">) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(approvalWorkflows).values(data);
  return true;
}

export async function updateApprovalWorkflow(
  id: number,
  data: Partial<Omit<ApprovalWorkflow, "id" | "createdAt" | "updatedAt">>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(approvalWorkflows).set(data).where(eq(approvalWorkflows.id, id));
}

// ============================================================================
// AUDIT LOGGING
// ============================================================================

export async function createAuditLog(data: Omit<AuditLog, "id" | "createdAt">) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create audit log: database not available");
    return;
  }

  try {
    await db.insert(auditLogs).values(data);
  } catch (error) {
    console.error("[Database] Failed to create audit log:", error);
  }
}

export async function getAuditLogsByOutstation(outstationId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(auditLogs).where(eq(auditLogs.outstationId, outstationId));
}
