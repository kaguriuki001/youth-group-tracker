/**
 * Admin Dashboard Service
 * Provides comprehensive management tools for Patron/Matron administrators
 */

import { getDb } from "../db.js";
import { parishes, outstations, members, users, events, financialTransactions } from "@/drizzle/schema";
import { eq, gte, lte, and, count, sum } from "drizzle-orm";

export interface ParishStats {
  id: number;
  name: string;
  totalOutstations: number;
  totalMembers: number;
  totalEvents: number;
  totalFinancial: number;
  activeUsers: number;
  createdAt: Date;
}

export interface AdminDashboardMetrics {
  totalParishes: number;
  totalOutstations: number;
  totalMembers: number;
  totalEvents: number;
  totalFinancial: number;
  activeUsers: number;
  parishes: ParishStats[];
  generatedAt: Date;
}

export interface UserManagementData {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  parish: string;
  outstation: string;
  status: string;
  createdAt: Date;
}

export interface ParishManagementData {
  id: number;
  name: string;
  location: string;
  outstations: number;
  members: number;
  events: number;
  financial: number;
  createdAt: Date;
}

/**
 * Get admin dashboard metrics
 */
export async function getAdminDashboardMetrics(): Promise<AdminDashboardMetrics> {
  try {
    const db = await getDb();
    if (!db) {
      return {
        totalParishes: 0,
        totalOutstations: 0,
        totalMembers: 0,
        totalEvents: 0,
        totalFinancial: 0,
        activeUsers: 0,
        parishes: [],
        generatedAt: new Date(),
      };
    }

    // Get total counts
    const parishCount = await db.select({ count: count() }).from(parishes);
    const outstationCount = await db.select({ count: count() }).from(outstations);
    const memberCount = await db.select({ count: count() }).from(members);
    const eventCount = await db.select({ count: count() }).from(events);
    const userCount = await db.select({ count: count() }).from(users);

    // Get financial totals
    const financialResult = await db
      .select({ total: sum(financialTransactions.amount) })
      .from(financialTransactions);
    const totalFinancial = Number(financialResult[0]?.total || 0);

    // Get parish-level stats
    const parishStats: ParishStats[] = [];
    const parishList = await db.select().from(parishes);

    for (const parish of parishList) {
      const outstationCount = await db
        .select({ count: count() })
        .from(outstations)
        .where(eq(outstations.parishId, parish.id));

      const memberCount = await db
        .select({ count: count() })
        .from(members)
        .innerJoin(outstations, eq(members.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      const eventCount = await db
        .select({ count: count() })
        .from(events)
        .innerJoin(outstations, eq(events.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      const financialResult = await db
        .select({ total: sum(financialTransactions.amount) })
        .from(financialTransactions)
        .innerJoin(outstations, eq(financialTransactions.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      parishStats.push({
        id: parish.id,
        name: parish.name,
        totalOutstations: outstationCount[0]?.count || 0,
        totalMembers: memberCount[0]?.count || 0,
        totalEvents: eventCount[0]?.count || 0,
        totalFinancial: Number(financialResult[0]?.total) || 0,
        activeUsers: 0,
        createdAt: parish.createdAt,
      });
    }

    return {
      totalParishes: parishCount[0]?.count || 0,
      totalOutstations: outstationCount[0]?.count || 0,
      totalMembers: memberCount[0]?.count || 0,
      totalEvents: eventCount[0]?.count || 0,
      totalFinancial: totalFinancial,
      activeUsers: userCount[0]?.count || 0,
      parishes: parishStats,
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error("[AdminDashboard] Error getting metrics:", error);
    throw error;
  }
}

/**
 * Get all users with their roles and assignments
 */
export async function getAllUsers(): Promise<UserManagementData[]> {
  try {
    const db = await getDb();
    if (!db) return [];

    const userList = await db.select().from(users);
    const userData: UserManagementData[] = [];

    for (const user of userList) {
      const role = user.role || "member";

      userData.push({
        id: user.id,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        role,
        parish: "N/A",
        outstation: "N/A",
        status: "active",
        createdAt: user.createdAt,
      });
    }

    return userData;
  } catch (error) {
    console.error("[AdminDashboard] Error getting users:", error);
    throw error;
  }
}

/**
 * Get all parishes with management data
 */
export async function getAllParishes(): Promise<ParishManagementData[]> {
  try {
    const db = await getDb();
    if (!db) return [];

    const parishList = await db.select().from(parishes);
    const parishData: ParishManagementData[] = [];

    for (const parish of parishList) {
      const outstationCount = await db
        .select({ count: count() })
        .from(outstations)
        .where(eq(outstations.parishId, parish.id));

      const memberCount = await db
        .select({ count: count() })
        .from(members)
        .innerJoin(outstations, eq(members.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      const eventCount = await db
        .select({ count: count() })
        .from(events)
        .innerJoin(outstations, eq(events.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      const financialResult = await db
        .select({ total: sum(financialTransactions.amount) })
        .from(financialTransactions)
        .innerJoin(outstations, eq(financialTransactions.outstationId, outstations.id))
        .where(eq(outstations.parishId, parish.id));

      parishData.push({
        id: parish.id,
        name: parish.name,
        location: parish.location || "N/A",
        outstations: outstationCount[0]?.count || 0,
        members: memberCount[0]?.count || 0,
        events: eventCount[0]?.count || 0,
        financial: Number(financialResult[0]?.total) || 0,
        createdAt: parish.createdAt,
      });
    }

    return parishData;
  } catch (error) {
    console.error("[AdminDashboard] Error getting parishes:", error);
    throw error;
  }
}

/**
 * Get parish-specific admin report
 */
export async function getParishAdminReport(parishId: number) {
  try {
    const db = await getDb();
    if (!db) return null;

    const parish = await db.select().from(parishes).where(eq(parishes.id, parishId));

    if (!parish.length) {
      return null;
    }

    const outstationList = await db
      .select()
      .from(outstations)
      .where(eq(outstations.parishId, parishId));

    const report = {
      parish: parish[0],
      outstations: outstationList,
      summary: {
        totalOutstations: outstationList.length,
        totalMembers: 0,
        totalEvents: 0,
        totalFinancial: 0,
      },
    };

    // Calculate totals
    for (const outstation of outstationList) {
      const memberCount = await db
        .select({ count: count() })
        .from(members)
        .where(eq(members.outstationId, outstation.id));

      const eventCount = await db
        .select({ count: count() })
        .from(events)
        .where(eq(events.outstationId, outstation.id));

      const financialResult = await db
        .select({ total: sum(financialTransactions.amount) })
        .from(financialTransactions)
        .where(eq(financialTransactions.outstationId, outstation.id));

      report.summary.totalMembers += memberCount[0]?.count || 0;
      report.summary.totalEvents += eventCount[0]?.count || 0;
      report.summary.totalFinancial += Number(financialResult[0]?.total || 0);
    }

    return report;
  } catch (error) {
    console.error("[AdminDashboard] Error getting parish report:", error);
    throw error;
  }
}

/**
 * Generate system-wide audit report
 */
export async function generateSystemAuditReport(startDate: Date, endDate: Date) {
  try {
    const db = await getDb();
    if (!db) return null;

    // Get all transactions in date range
    const transactions = await db
      .select()
      .from(financialTransactions)
      .where(
        and(
          gte(financialTransactions.createdAt, startDate),
          lte(financialTransactions.createdAt, endDate)
        )
      );

    // Get all events in date range
    const eventList = await db
      .select()
      .from(events)
      .where(
        and(
          gte(events.eventDate, startDate),
          lte(events.eventDate, endDate)
        )
      );

    // Get all new members in date range
    const newMembers = await db
      .select()
      .from(members)
      .where(
        and(
          gte(members.createdAt, startDate),
          lte(members.createdAt, endDate)
        )
      );

    return {
      period: {
        startDate,
        endDate,
      },
      summary: {
        totalTransactions: transactions.length,
        totalEvents: eventList.length,
        newMembers: newMembers.length,
      },
      transactions,
      events: eventList,
      newMembers,
      generatedAt: new Date(),
    };
  } catch (error) {
    console.error("[AdminDashboard] Error generating audit report:", error);
    throw error;
  }
}

console.log("[AdminDashboard] Admin dashboard service initialized");
