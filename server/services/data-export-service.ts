/**
 * Data Export Service
 * Exports data to CSV and Excel formats
 */

export interface ExportOptions {
  format: "csv" | "excel" | "json";
  includeHeaders?: boolean;
  delimiter?: string;
}

/**
 * Convert data to CSV format
 */
export function convertToCSV(data: any[], headers?: string[]): string {
  if (!data || data.length === 0) {
    return "";
  }

  // Get headers from first object if not provided
  const csvHeaders = headers || Object.keys(data[0]);

  // Create header row
  const headerRow = csvHeaders.map((h) => `"${h}"`).join(",");

  // Create data rows
  const dataRows = data.map((row) =>
    csvHeaders.map((header) => {
      const value = row[header];
      if (value === null || value === undefined) {
        return '""';
      }
      if (typeof value === "string") {
        return `"${value.replace(/"/g, '""')}"`;
      }
      if (value instanceof Date) {
        return `"${value.toLocaleDateString()}"`;
      }
      return `"${value}"`;
    }).join(",")
  );

  return [headerRow, ...dataRows].join("\n");
}

/**
 * Export members to CSV
 */
export function exportMembersCSV(members: any[]): string {
  const headers = ["ID", "Name", "Email", "Phone", "Role", "Gender", "Occupation", "Join Date", "Status"];

  const data = members.map((m) => ({
    ID: m.id,
    Name: m.name,
    Email: m.email,
    Phone: m.phone,
    Role: m.role,
    Gender: m.gender || "",
    Occupation: m.occupation || "",
    "Join Date": m.joinDate instanceof Date ? m.joinDate.toLocaleDateString() : m.joinDate,
    Status: m.status,
  }));

  return convertToCSV(data, headers);
}

/**
 * Export financial transactions to CSV
 */
export function exportFinancialTransactionsCSV(transactions: any[]): string {
  const headers = ["Date", "Description", "Category", "Type", "Amount", "Status", "Approved By"];

  const data = transactions.map((t) => ({
    Date: t.date instanceof Date ? t.date.toLocaleDateString() : t.date,
    Description: t.description,
    Category: t.category,
    Type: t.type,
    Amount: t.amount,
    Status: t.status,
    "Approved By": t.approvedBy || "",
  }));

  return convertToCSV(data, headers);
}

/**
 * Export attendance records to CSV
 */
export function exportAttendanceCSV(attendance: any[]): string {
  const headers = ["Date", "Member Name", "Event", "Status", "Check-in Time"];

  const data = attendance.map((a) => ({
    Date: a.date instanceof Date ? a.date.toLocaleDateString() : a.date,
    "Member Name": a.memberName,
    Event: a.event,
    Status: a.status,
    "Check-in Time": a.checkInTime || "",
  }));

  return convertToCSV(data, headers);
}

/**
 * Export events to CSV
 */
export function exportEventsCSV(events: any[]): string {
  const headers = ["Title", "Date", "Time", "Location", "Type", "Attendees", "Status"];

  const data = events.map((e) => ({
    Title: e.title,
    Date: e.date instanceof Date ? e.date.toLocaleDateString() : e.date,
    Time: e.time,
    Location: e.location,
    Type: e.type,
    Attendees: e.attendees || 0,
    Status: e.status,
  }));

  return convertToCSV(data, headers);
}

/**
 * Export meeting minutes to CSV
 */
export function exportMinutesCSV(minutes: any[]): string {
  const headers = ["Date", "Title", "Attendees", "Status", "Created By"];

  const data = minutes.map((m) => ({
    Date: m.date instanceof Date ? m.date.toLocaleDateString() : m.date,
    Title: m.title,
    Attendees: m.attendees?.join("; ") || "",
    Status: m.status,
    "Created By": m.createdBy,
  }));

  return convertToCSV(data, headers);
}

/**
 * Export capacity building records to CSV
 */
export function exportCapacityBuildingCSV(records: any[]): string {
  const headers = ["Date", "Topic", "Facilitator", "Participants", "Duration (hours)", "Status"];

  const data = records.map((r) => ({
    Date: r.date instanceof Date ? r.date.toLocaleDateString() : r.date,
    Topic: r.topic,
    Facilitator: r.facilitator,
    Participants: r.participants || 0,
    "Duration (hours)": r.duration,
    Status: r.status,
  }));

  return convertToCSV(data, headers);
}

/**
 * Create downloadable CSV file
 */
export function createCSVFile(content: string, filename: string): { content: string; filename: string; mimeType: string } {
  return {
    content,
    filename: `${filename}_${new Date().toISOString().split("T")[0]}.csv`,
    mimeType: "text/csv",
  };
}

/**
 * Create downloadable Excel file (as CSV for now, can integrate xlsx library later)
 */
export function createExcelFile(content: string, filename: string): { content: string; filename: string; mimeType: string } {
  return {
    content,
    filename: `${filename}_${new Date().toISOString().split("T")[0]}.xlsx`,
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  };
}

/**
 * Generate financial summary report
 */
export function generateFinancialSummaryCSV(summary: {
  period: string;
  totalInflows: number;
  totalOutflows: number;
  balance: number;
  categories: Array<{ category: string; amount: number }>;
}): string {
  const lines = [
    `Financial Summary Report - ${summary.period}`,
    "",
    "Summary",
    "Total Inflows,Total Outflows,Balance",
    `${summary.totalInflows},${summary.totalOutflows},${summary.balance}`,
    "",
    "By Category",
    "Category,Amount",
    ...summary.categories.map((c) => `${c.category},${c.amount}`),
  ];

  return lines.join("\n");
}

/**
 * Generate membership statistics report
 */
export function generateMembershipStatsCSV(stats: {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  byRole: Record<string, number>;
  byGender: Record<string, number>;
}): string {
  const lines = [
    "Membership Statistics Report",
    "",
    "Overall Statistics",
    "Total Members,Active,Inactive,Suspended",
    `${stats.total},${stats.active},${stats.inactive},${stats.suspended}`,
    "",
    "By Role",
    "Role,Count",
    ...Object.entries(stats.byRole).map(([role, count]) => `${role},${count}`),
    "",
    "By Gender",
    "Gender,Count",
    ...Object.entries(stats.byGender).map(([gender, count]) => `${gender},${count}`),
  ];

  return lines.join("\n");
}

/**
 * Generate attendance summary report
 */
export function generateAttendanceSummaryCSV(summary: {
  period: string;
  totalEvents: number;
  totalAttendances: number;
  averageAttendance: number;
  topAttendees: Array<{ name: string; count: number }>;
}): string {
  const lines = [
    `Attendance Summary Report - ${summary.period}`,
    "",
    "Summary",
    "Total Events,Total Attendances,Average Attendance",
    `${summary.totalEvents},${summary.totalAttendances},${summary.averageAttendance.toFixed(2)}`,
    "",
    "Top Attendees",
    "Member Name,Attendance Count",
    ...summary.topAttendees.map((a) => `${a.name},${a.count}`),
  ];

  return lines.join("\n");
}

/**
 * Export all data (comprehensive backup)
 */
export function exportAllDataJSON(data: Record<string, any[]>): string {
  return JSON.stringify(data, null, 2);
}

/**
 * Validate export data
 */
export function validateExportData(data: any[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!Array.isArray(data)) {
    errors.push("Data must be an array");
  }

  if (data.length === 0) {
    errors.push("No data to export");
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
