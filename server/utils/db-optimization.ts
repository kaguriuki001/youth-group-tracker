/**
 * Database Optimization Utilities
 * Implements query optimization, indexing, and performance monitoring
 */

/**
 * Database indexes for optimal query performance
 * Run these migrations to add indexes to the database
 */
export const databaseIndexes = `
-- Member indexes
CREATE INDEX IF NOT EXISTS idx_members_status ON members(status);
CREATE INDEX IF NOT EXISTS idx_members_outstation ON members(outstation_id);
CREATE INDEX IF NOT EXISTS idx_members_role ON members(role);
CREATE INDEX IF NOT EXISTS idx_members_created ON members(created_at);

-- Message indexes
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);
CREATE INDEX IF NOT EXISTS idx_messages_read ON messages(read_at);

-- Event indexes
CREATE INDEX IF NOT EXISTS idx_events_outstation ON events(outstation_id);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_created ON events(created_at);

-- Attendance indexes
CREATE INDEX IF NOT EXISTS idx_attendance_event ON attendance(event_id);
CREATE INDEX IF NOT EXISTS idx_attendance_member ON attendance(member_id);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(status);
CREATE INDEX IF NOT EXISTS idx_attendance_created ON attendance(created_at);

-- Financial indexes
CREATE INDEX IF NOT EXISTS idx_financial_outstation ON financial_transactions(outstation_id);
CREATE INDEX IF NOT EXISTS idx_financial_type ON financial_transactions(type);
CREATE INDEX IF NOT EXISTS idx_financial_date ON financial_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_financial_category ON financial_transactions(category);

-- Notification indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON notifications(created_at);

-- Approval indexes
CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status);
CREATE INDEX IF NOT EXISTS idx_approvals_approver ON approvals(approver_id);
CREATE INDEX IF NOT EXISTS idx_approvals_created ON approvals(created_at);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_members_outstation_status ON members(outstation_id, status);
CREATE INDEX IF NOT EXISTS idx_messages_conversation_created ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_events_outstation_date ON events(outstation_id, event_date);
CREATE INDEX IF NOT EXISTS idx_attendance_event_member ON attendance(event_id, member_id);
CREATE INDEX IF NOT EXISTS idx_financial_outstation_date ON financial_transactions(outstation_id, transaction_date);
`;

/**
 * Query optimization patterns
 */
export const queryOptimizations = {
  /**
   * Use SELECT with specific columns instead of SELECT *
   */
  selectSpecificColumns: `
    -- BAD
    SELECT * FROM members WHERE outstation_id = 1;
    
    -- GOOD
    SELECT id, name, email, phone, role FROM members WHERE outstation_id = 1;
  `,

  /**
   * Use LIMIT to paginate large result sets
   */
  pagination: `
    -- BAD
    SELECT * FROM messages WHERE conversation_id = 1;
    
    -- GOOD
    SELECT * FROM messages WHERE conversation_id = 1 ORDER BY created_at DESC LIMIT 50 OFFSET 0;
  `,

  /**
   * Use JOIN instead of multiple queries
   */
  joinQueries: `
    -- BAD (N+1 queries)
    SELECT * FROM members WHERE outstation_id = 1;
    -- Then loop and query for each member's role
    
    -- GOOD (1 query)
    SELECT m.*, r.name as role_name FROM members m
    LEFT JOIN roles r ON m.role_id = r.id
    WHERE m.outstation_id = 1;
  `,

  /**
   * Use WHERE clauses to filter early
   */
  earlyFiltering: `
    -- BAD
    SELECT * FROM messages WHERE YEAR(created_at) = 2026;
    
    -- GOOD
    SELECT * FROM messages WHERE created_at >= '2026-01-01' AND created_at < '2027-01-01';
  `,

  /**
   * Use EXPLAIN to analyze queries
   */
  explainQueries: `
    EXPLAIN ANALYZE SELECT * FROM members WHERE outstation_id = 1 AND status = 'active';
  `,
};

/**
 * Connection pooling configuration
 */
export const connectionPoolConfig = {
  min: 2,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  statement_timeout: 30000,
  query_timeout: 30000,
};

/**
 * Performance monitoring utilities
 */
export class PerformanceMonitor {
  private metrics: Map<string, { count: number; totalTime: number; avgTime: number }> = new Map();

  record(operation: string, durationMs: number): void {
    const existing = this.metrics.get(operation) || { count: 0, totalTime: 0, avgTime: 0 };

    existing.count++;
    existing.totalTime += durationMs;
    existing.avgTime = existing.totalTime / existing.count;

    this.metrics.set(operation, existing);

    if (durationMs > 1000) {
      console.warn(`[PERF] Slow operation: ${operation} took ${durationMs}ms`);
    }
  }

  getMetrics(operation?: string) {
    if (operation) {
      return this.metrics.get(operation);
    }

    return Array.from(this.metrics.entries()).map(([op, metrics]) => ({
      operation: op,
      ...metrics,
    }));
  }

  reset(): void {
    this.metrics.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * Query result caching wrapper
 */
export async function cachedQuery<T>(
  key: string,
  queryFn: () => Promise<T>,
  ttlSeconds: number = 3600
): Promise<T> {
  // TODO: Implement with Redis cache
  // For now, just execute the query
  return queryFn();
}

/**
 * Batch query execution
 */
export async function batchQuery<T>(
  queries: Array<() => Promise<T>>,
  concurrency: number = 5
): Promise<T[]> {
  const results: T[] = [];
  const executing: Promise<void>[] = [];

  for (const query of queries) {
    const promise = query().then((result) => {
      results.push(result);
    });

    executing.push(promise);

    if (executing.length >= concurrency) {
      await Promise.race(executing);
      executing.splice(
        executing.findIndex((p) => p === promise),
        1
      );
    }
  }

  await Promise.all(executing);
  return results;
}

/**
 * Query timeout wrapper
 */
export async function queryWithTimeout<T>(
  queryFn: () => Promise<T>,
  timeoutMs: number = 30000
): Promise<T> {
  return Promise.race([
    queryFn(),
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Query timeout")), timeoutMs)
    ),
  ]);
}

/**
 * Lazy loading helper
 */
export function createPaginationHelper(totalItems: number, pageSize: number = 50) {
  return {
    getTotalPages: () => Math.ceil(totalItems / pageSize),
    getOffset: (page: number) => (page - 1) * pageSize,
    hasNextPage: (page: number) => page < Math.ceil(totalItems / pageSize),
    hasPreviousPage: (page: number) => page > 1,
  };
}

console.log("[DB] Database optimization utilities initialized");
