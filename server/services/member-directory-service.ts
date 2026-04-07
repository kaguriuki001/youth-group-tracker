/**
 * Member Directory Service
 * Provides search, filtering, and contact management for members
 */

export interface MemberDirectoryEntry {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  dateOfBirth?: string;
  gender?: string;
  occupation?: string;
  joinDate: Date;
  photoUrl?: string;
  status: "active" | "inactive" | "suspended";
  lastActive?: Date;
}

export interface SearchFilters {
  query?: string;
  role?: string;
  status?: string;
  gender?: string;
  dateRange?: { start: Date; end: Date };
  limit?: number;
  offset?: number;
}

// Mock member data
const mockMembers: MemberDirectoryEntry[] = [
  {
    id: 1,
    name: "John Mwangi",
    email: "john.mwangi@example.com",
    phone: "+254712000004",
    role: "Moderator",
    dateOfBirth: "1985-05-15",
    gender: "Male",
    occupation: "Engineer",
    joinDate: new Date("2020-01-15"),
    status: "active",
    lastActive: new Date(),
  },
  {
    id: 2,
    name: "Sarah Kariuki",
    email: "sarah.kariuki@example.com",
    phone: "+254712000006",
    role: "Secretary",
    dateOfBirth: "1988-03-22",
    gender: "Female",
    occupation: "Teacher",
    joinDate: new Date("2019-06-10"),
    status: "active",
    lastActive: new Date(),
  },
  {
    id: 3,
    name: "James Kipchoge",
    email: "james.kipchoge@example.com",
    phone: "+254712000008",
    role: "Treasurer",
    dateOfBirth: "1990-08-30",
    gender: "Male",
    occupation: "Accountant",
    joinDate: new Date("2021-02-20"),
    status: "active",
    lastActive: new Date(),
  },
  {
    id: 4,
    name: "Michael Kipchoge",
    email: "michael.kipchoge@example.com",
    phone: "+254712000011",
    role: "Member",
    dateOfBirth: "2005-12-10",
    gender: "Male",
    occupation: "Student",
    joinDate: new Date("2023-09-01"),
    status: "active",
    lastActive: new Date(),
  },
];

/**
 * Search members by query
 */
export function searchMembers(filters: SearchFilters): MemberDirectoryEntry[] {
  let results = [...mockMembers];

  // Filter by query (name, email, phone)
  if (filters.query) {
    const query = filters.query.toLowerCase();
    results = results.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.email.toLowerCase().includes(query) ||
        m.phone.includes(query)
    );
  }

  // Filter by role
  if (filters.role) {
    results = results.filter((m) => m.role === filters.role);
  }

  // Filter by status
  if (filters.status) {
    results = results.filter((m) => m.status === filters.status);
  }

  // Filter by gender
  if (filters.gender) {
    results = results.filter((m) => m.gender === filters.gender);
  }

  // Filter by date range (join date)
  if (filters.dateRange) {
    results = results.filter(
      (m) =>
        m.joinDate >= filters.dateRange!.start &&
        m.joinDate <= filters.dateRange!.end
    );
  }

  // Sort by name
  results.sort((a, b) => a.name.localeCompare(b.name));

  // Apply pagination
  const offset = filters.offset || 0;
  const limit = filters.limit || 50;

  return results.slice(offset, offset + limit);
}

/**
 * Get member by ID
 */
export function getMemberById(memberId: number): MemberDirectoryEntry | null {
  return mockMembers.find((m) => m.id === memberId) || null;
}

/**
 * Get all members
 */
export function getAllMembers(limit: number = 50, offset: number = 0): MemberDirectoryEntry[] {
  return mockMembers.slice(offset, offset + limit);
}

/**
 * Get members by role
 */
export function getMembersByRole(role: string): MemberDirectoryEntry[] {
  return mockMembers.filter((m) => m.role === role);
}

/**
 * Get active members
 */
export function getActiveMembers(): MemberDirectoryEntry[] {
  return mockMembers.filter((m) => m.status === "active");
}

/**
 * Get members by status
 */
export function getMembersByStatus(status: string): MemberDirectoryEntry[] {
  return mockMembers.filter((m) => m.status === status);
}

/**
 * Get member statistics
 */
export function getMemberStatistics(): {
  total: number;
  active: number;
  inactive: number;
  suspended: number;
  byRole: Record<string, number>;
  byGender: Record<string, number>;
} {
  const stats = {
    total: mockMembers.length,
    active: mockMembers.filter((m) => m.status === "active").length,
    inactive: mockMembers.filter((m) => m.status === "inactive").length,
    suspended: mockMembers.filter((m) => m.status === "suspended").length,
    byRole: {} as Record<string, number>,
    byGender: {} as Record<string, number>,
  };

  // Count by role
  mockMembers.forEach((m) => {
    stats.byRole[m.role] = (stats.byRole[m.role] || 0) + 1;
  });

  // Count by gender
  mockMembers.forEach((m) => {
    if (m.gender) {
      stats.byGender[m.gender] = (stats.byGender[m.gender] || 0) + 1;
    }
  });

  return stats;
}

/**
 * Export members to CSV format
 */
export function exportMembersToCSV(members: MemberDirectoryEntry[]): string {
  const headers = ["ID", "Name", "Email", "Phone", "Role", "Gender", "Occupation", "Join Date", "Status"];
  const rows = members.map((m) => [
    m.id,
    m.name,
    m.email,
    m.phone,
    m.role,
    m.gender || "",
    m.occupation || "",
    m.joinDate.toLocaleDateString(),
    m.status,
  ]);

  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return csv;
}

/**
 * Export members to JSON format
 */
export function exportMembersToJSON(members: MemberDirectoryEntry[]): string {
  return JSON.stringify(members, null, 2);
}

/**
 * Get contact list (for sending messages/emails)
 */
export function getContactList(filters: SearchFilters): Array<{ name: string; email: string; phone: string }> {
  const members = searchMembers(filters);
  return members.map((m) => ({
    name: m.name,
    email: m.email,
    phone: m.phone,
  }));
}

/**
 * Get member count
 */
export function getMemberCount(): number {
  return mockMembers.length;
}

/**
 * Get members joined in last N days
 */
export function getNewMembers(days: number): MemberDirectoryEntry[] {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return mockMembers.filter((m) => m.joinDate >= cutoffDate);
}

/**
 * Get recently active members
 */
export function getRecentlyActivMembers(days: number = 7): MemberDirectoryEntry[] {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return mockMembers.filter((m) => m.lastActive && m.lastActive >= cutoffDate);
}
