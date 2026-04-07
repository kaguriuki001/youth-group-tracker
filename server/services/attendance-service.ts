/**
 * Attendance Service
 * Handles event attendance tracking and QR code check-in
 */

export interface AttendanceRecord {
  id: string;
  eventId: number;
  memberId: number;
  memberName: string;
  checkInTime: Date;
  checkOutTime?: Date;
  status: "present" | "absent" | "late" | "excused";
  notes?: string;
}

export interface AttendanceQRCode {
  id: string;
  eventId: number;
  code: string;
  createdAt: Date;
  expiresAt: Date;
  scans: number;
}

export interface AttendanceReport {
  eventId: number;
  eventName: string;
  date: Date;
  totalExpected: number;
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  attendanceRate: number;
  records: AttendanceRecord[];
}

// In-memory attendance store (in production, use database)
const attendanceStore: Map<string, AttendanceRecord[]> = new Map();
const qrCodeStore: Map<string, AttendanceQRCode> = new Map();

/**
 * Generate QR code for event check-in
 */
export function generateEventQRCode(eventId: number): AttendanceQRCode {
  const qrId = `qr_${Date.now()}_${Math.random()}`;
  const code = `EVENT_${eventId}_${Date.now()}`;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  const qrCode: AttendanceQRCode = {
    id: qrId,
    eventId,
    code,
    createdAt: new Date(),
    expiresAt,
    scans: 0,
  };

  qrCodeStore.set(qrId, qrCode);
  console.log(`[ATTENDANCE] QR Code generated for event ${eventId}: ${code}`);

  return qrCode;
}

/**
 * Check in member via QR code
 */
export function checkInMemberViaQR(
  qrCodeId: string,
  memberId: number,
  memberName: string
): { success: boolean; message: string; record?: AttendanceRecord } {
  const qrCode = qrCodeStore.get(qrCodeId);

  if (!qrCode) {
    return { success: false, message: "QR Code not found" };
  }

  if (new Date() > qrCode.expiresAt) {
    return { success: false, message: "QR Code expired" };
  }

  const eventId = qrCode.eventId;
  const key = `event_${eventId}`;

  if (!attendanceStore.has(key)) {
    attendanceStore.set(key, []);
  }

  // Check if already checked in
  const records = attendanceStore.get(key)!;
  const existingRecord = records.find((r) => r.memberId === memberId);

  if (existingRecord && !existingRecord.checkOutTime) {
    return { success: false, message: "Member already checked in" };
  }

  // Create new attendance record
  const record: AttendanceRecord = {
    id: `att_${Date.now()}_${Math.random()}`,
    eventId,
    memberId,
    memberName,
    checkInTime: new Date(),
    status: "present",
  };

  records.push(record);
  qrCode.scans += 1;

  console.log(`[ATTENDANCE] Member ${memberName} checked in to event ${eventId}`);

  return { success: true, message: "Check-in successful", record };
}

/**
 * Check out member
 */
export function checkOutMember(eventId: number, memberId: number): boolean {
  const key = `event_${eventId}`;
  const records = attendanceStore.get(key);

  if (!records) return false;

  const record = records.find((r) => r.memberId === memberId && !r.checkOutTime);

  if (record) {
    record.checkOutTime = new Date();
    console.log(`[ATTENDANCE] Member ${record.memberName} checked out from event ${eventId}`);
    return true;
  }

  return false;
}

/**
 * Mark member as present
 */
export function markMemberPresent(eventId: number, memberId: number, memberName: string): AttendanceRecord | null {
  const key = `event_${eventId}`;

  if (!attendanceStore.has(key)) {
    attendanceStore.set(key, []);
  }

  const records = attendanceStore.get(key)!;

  // Check if record already exists
  let record = records.find((r) => r.memberId === memberId);

  if (!record) {
    record = {
      id: `att_${Date.now()}_${Math.random()}`,
      eventId,
      memberId,
      memberName,
      checkInTime: new Date(),
      status: "present",
    };
    records.push(record);
  } else {
    record.status = "present";
    record.checkInTime = new Date();
  }

  console.log(`[ATTENDANCE] Member ${memberName} marked present for event ${eventId}`);
  return record;
}

/**
 * Mark member as absent
 */
export function markMemberAbsent(eventId: number, memberId: number, memberName: string, notes?: string): AttendanceRecord | null {
  const key = `event_${eventId}`;

  if (!attendanceStore.has(key)) {
    attendanceStore.set(key, []);
  }

  const records = attendanceStore.get(key)!;

  let record = records.find((r) => r.memberId === memberId);

  if (!record) {
    record = {
      id: `att_${Date.now()}_${Math.random()}`,
      eventId,
      memberId,
      memberName,
      checkInTime: new Date(),
      status: "absent",
      notes,
    };
    records.push(record);
  } else {
    record.status = "absent";
    record.notes = notes;
  }

  console.log(`[ATTENDANCE] Member ${memberName} marked absent for event ${eventId}`);
  return record;
}

/**
 * Mark member as late
 */
export function markMemberLate(eventId: number, memberId: number, memberName: string): AttendanceRecord | null {
  const key = `event_${eventId}`;

  if (!attendanceStore.has(key)) {
    attendanceStore.set(key, []);
  }

  const records = attendanceStore.get(key)!;

  let record = records.find((r) => r.memberId === memberId);

  if (!record) {
    record = {
      id: `att_${Date.now()}_${Math.random()}`,
      eventId,
      memberId,
      memberName,
      checkInTime: new Date(),
      status: "late",
    };
    records.push(record);
  } else {
    record.status = "late";
  }

  console.log(`[ATTENDANCE] Member ${memberName} marked late for event ${eventId}`);
  return record;
}

/**
 * Get attendance records for event
 */
export function getEventAttendance(eventId: number): AttendanceRecord[] {
  const key = `event_${eventId}`;
  return attendanceStore.get(key) || [];
}

/**
 * Get member attendance history
 */
export function getMemberAttendanceHistory(memberId: number): AttendanceRecord[] {
  const history: AttendanceRecord[] = [];

  attendanceStore.forEach((records) => {
    records.forEach((record) => {
      if (record.memberId === memberId) {
        history.push(record);
      }
    });
  });

  return history.sort((a, b) => b.checkInTime.getTime() - a.checkInTime.getTime());
}

/**
 * Generate attendance report for event
 */
export function generateAttendanceReport(eventId: number, eventName: string, eventDate: Date, expectedMembers: number): AttendanceReport {
  const records = getEventAttendance(eventId);

  const totalPresent = records.filter((r) => r.status === "present").length;
  const totalAbsent = records.filter((r) => r.status === "absent").length;
  const totalLate = records.filter((r) => r.status === "late").length;
  const attendanceRate = expectedMembers > 0 ? (totalPresent / expectedMembers) * 100 : 0;

  return {
    eventId,
    eventName,
    date: eventDate,
    totalExpected: expectedMembers,
    totalPresent,
    totalAbsent,
    totalLate,
    attendanceRate: Math.round(attendanceRate * 100) / 100,
    records,
  };
}

/**
 * Export attendance as CSV
 */
export function exportAttendanceAsCSV(eventId: number, eventName: string): string {
  const records = getEventAttendance(eventId);

  const headers = ["Member Name", "Check-in Time", "Check-out Time", "Status", "Notes"];
  const rows = records.map((r) => [
    r.memberName,
    r.checkInTime.toLocaleString(),
    r.checkOutTime?.toLocaleString() || "",
    r.status,
    r.notes || "",
  ]);

  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return `Event: ${eventName}\nDate: ${new Date().toLocaleDateString()}\n\n${csv}`;
}

/**
 * Get QR code by ID
 */
export function getQRCode(qrCodeId: string): AttendanceQRCode | null {
  return qrCodeStore.get(qrCodeId) || null;
}

/**
 * Get QR codes for event
 */
export function getEventQRCodes(eventId: number): AttendanceQRCode[] {
  const codes: AttendanceQRCode[] = [];

  qrCodeStore.forEach((code) => {
    if (code.eventId === eventId) {
      codes.push(code);
    }
  });

  return codes;
}

/**
 * Invalidate QR code
 */
export function invalidateQRCode(qrCodeId: string): boolean {
  const qrCode = qrCodeStore.get(qrCodeId);

  if (qrCode) {
    qrCode.expiresAt = new Date(); // Set to past date
    console.log(`[ATTENDANCE] QR Code ${qrCodeId} invalidated`);
    return true;
  }

  return false;
}

/**
 * Get attendance statistics for member
 */
export function getMemberAttendanceStats(memberId: number): {
  totalEvents: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  attendanceRate: number;
} {
  const history = getMemberAttendanceHistory(memberId);

  const presentCount = history.filter((r) => r.status === "present").length;
  const absentCount = history.filter((r) => r.status === "absent").length;
  const lateCount = history.filter((r) => r.status === "late").length;
  const totalEvents = history.length;
  const attendanceRate = totalEvents > 0 ? (presentCount / totalEvents) * 100 : 0;

  return {
    totalEvents,
    presentCount,
    absentCount,
    lateCount,
    attendanceRate: Math.round(attendanceRate * 100) / 100,
  };
}
