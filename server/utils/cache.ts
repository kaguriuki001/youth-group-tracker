/**
 * Caching Layer
 * Implements multi-level caching for performance optimization
 */

export interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  hits: number;
}

/**
 * In-memory cache (for development/testing)
 * In production, use Redis
 */
class MemoryCache {
  private cache = new Map<string, CacheEntry<any>>();
  private stats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
  };

  set<T>(key: string, value: T, ttlSeconds: number = 3600): void {
    this.cache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000,
      hits: 0,
    });
    this.stats.sets++;
    console.log(`[CACHE] SET ${key} (TTL: ${ttlSeconds}s)`);
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      this.stats.misses++;
      return null;
    }

    entry.hits++;
    this.stats.hits++;
    return entry.value as T;
  }

  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) this.stats.deletes++;
    return deleted;
  }

  clear(): void {
    this.cache.clear();
    console.log("[CACHE] Cleared all cache");
  }

  getStats() {
    const total = this.stats.hits + this.stats.misses;
    const hitRate = total > 0 ? ((this.stats.hits / total) * 100).toFixed(2) : "0.00";
    return {
      ...this.stats,
      hitRate: `${hitRate}%`,
      size: this.cache.size,
    };
  }

  cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
        cleaned++;
      }
    }

    if (cleaned > 0) {
      console.log(`[CACHE] Cleaned ${cleaned} expired entries`);
    }
  }
}

// Global cache instance
export const cache = new MemoryCache();

// Run cleanup every 5 minutes
setInterval(() => cache.cleanup(), 5 * 60 * 1000);

/**
 * Cache key generators
 */
export const cacheKeys = {
  member: (id: number) => `member:${id}`,
  members: (status?: string) => `members:${status || "all"}`,
  memberStats: (id: number) => `member:stats:${id}`,
  conversation: (id: string) => `conv:${id}`,
  messages: (convId: string) => `messages:${convId}`,
  event: (id: number) => `event:${id}`,
  events: (status?: string) => `events:${status || "all"}`,
  attendance: (eventId: number) => `attendance:${eventId}`,
  financial: (period: string) => `financial:${period}`,
  financialSummary: (period: string) => `financial:summary:${period}`,
  notifications: (userId: number) => `notifications:${userId}`,
  permissions: (userId: number) => `permissions:${userId}`,
};

/**
 * Cache invalidation utilities
 */
export const invalidateCache = {
  member: (id: number) => {
    cache.delete(cacheKeys.member(id));
    cache.delete(cacheKeys.memberStats(id));
    cache.delete(cacheKeys.members());
    console.log(`[CACHE] Invalidated member ${id}`);
  },

  event: (id: number) => {
    cache.delete(cacheKeys.event(id));
    cache.delete(cacheKeys.events());
    cache.delete(cacheKeys.attendance(id));
    console.log(`[CACHE] Invalidated event ${id}`);
  },

  conversation: (id: string) => {
    cache.delete(cacheKeys.conversation(id));
    cache.delete(cacheKeys.messages(id));
    console.log(`[CACHE] Invalidated conversation ${id}`);
  },

  financial: (period: string) => {
    cache.delete(cacheKeys.financial(period));
    cache.delete(cacheKeys.financialSummary(period));
    console.log(`[CACHE] Invalidated financial data for ${period}`);
  },

  user: (userId: number) => {
    cache.delete(cacheKeys.notifications(userId));
    cache.delete(cacheKeys.permissions(userId));
    console.log(`[CACHE] Invalidated user ${userId}`);
  },

  all: () => {
    cache.clear();
    console.log("[CACHE] Invalidated all cache");
  },
};

/**
 * Memoization decorator for functions
 */
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  ttlSeconds: number = 3600,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);

    const cached = cache.get(key);
    if (cached !== null) {
      return cached;
    }

    const result = fn(...args);
    cache.set(key, result, ttlSeconds);
    return result;
  }) as T;
}

/**
 * Query optimization utilities
 */
export interface QueryStats {
  query: string;
  duration: number;
  rows: number;
  timestamp: Date;
}

const queryStats: QueryStats[] = [];

export function recordQuery(query: string, duration: number, rows: number): void {
  queryStats.push({
    query,
    duration,
    rows,
    timestamp: new Date(),
  });

  if (duration > 1000) {
    console.warn(`[SLOW QUERY] ${duration}ms: ${query.substring(0, 100)}`);
  }
}

export function getSlowQueries(thresholdMs: number = 1000): QueryStats[] {
  return queryStats.filter((q) => q.duration > thresholdMs).sort((a, b) => b.duration - a.duration);
}

export function getQueryStats() {
  const total = queryStats.length;
  const avgDuration = total > 0 ? queryStats.reduce((sum, q) => sum + q.duration, 0) / total : 0;
  const maxDuration = total > 0 ? Math.max(...queryStats.map((q) => q.duration)) : 0;
  const slowQueries = getSlowQueries().length;

  return {
    total,
    avgDuration: avgDuration.toFixed(2),
    maxDuration,
    slowQueries,
  };
}

/**
 * Batch operations for performance
 */
export async function batchInsert<T>(
  items: T[],
  batchSize: number = 100,
  insertFn: (batch: T[]) => Promise<void>
): Promise<void> {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);
    await insertFn(batch);
    console.log(`[BATCH] Inserted ${batch.length} items (${i + batch.length}/${items.length})`);
  }
}

/**
 * Lazy loading utilities
 */
export interface LazyLoadOptions {
  pageSize: number;
  maxPages: number;
}

export function createLazyLoader<T>(
  items: T[],
  options: LazyLoadOptions = { pageSize: 20, maxPages: 10 }
) {
  return {
    getPage: (pageNumber: number): T[] => {
      if (pageNumber > options.maxPages) {
        return [];
      }

      const start = pageNumber * options.pageSize;
      const end = start + options.pageSize;
      return items.slice(start, end);
    },

    getTotalPages: (): number => {
      return Math.ceil(items.length / options.pageSize);
    },

    hasMore: (pageNumber: number): boolean => {
      return pageNumber < Math.ceil(items.length / options.pageSize) - 1;
    },
  };
}

console.log("[CACHE] Cache layer initialized");
