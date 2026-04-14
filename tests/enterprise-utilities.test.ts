import { describe, it, expect, beforeEach } from "vitest";
import { cache, cacheKeys, invalidateCache } from "../server/utils/cache";
import { CircuitBreaker, retryWithBackoff, withFallback } from "../server/utils/error-handling";

describe("Enterprise Utilities", () => {
  describe("Cache Layer", () => {
    beforeEach(() => {
      cache.clear();
    });

    it("should set and get cache values", () => {
      cache.set("test:key", { data: "value" }, 3600);
      const result = cache.get("test:key");

      expect(result).toEqual({ data: "value" });
    });

    it("should return null for expired cache", () => {
      cache.set("test:key", { data: "value" }, 0); // Expire immediately
      setTimeout(() => {
        const result = cache.get("test:key");
        expect(result).toBeNull();
      }, 100);
    });

    it("should delete cache entries", () => {
      cache.set("test:key", { data: "value" });
      const deleted = cache.delete("test:key");

      expect(deleted).toBe(true);
      expect(cache.get("test:key")).toBeNull();
    });

    it("should track cache statistics", () => {
      cache.set("stat-key1", "value1");
      cache.set("stat-key2", "value2");

      cache.get("stat-key1"); // Hit
      cache.get("stat-key1"); // Hit
      cache.get("stat-key3"); // Miss

      const stats = cache.getStats();
      expect(stats.hits).toBeGreaterThanOrEqual(2);
      expect(stats.misses).toBeGreaterThanOrEqual(1);
      expect(stats.sets).toBeGreaterThanOrEqual(2);
    });

    it("should generate correct cache keys", () => {
      expect(cacheKeys.member(1)).toBe("member:1");
      expect(cacheKeys.event(5)).toBe("event:5");
      expect(cacheKeys.conversation("conv123")).toBe("conv:conv123");
    });

    it("should invalidate member cache", () => {
      cache.set(cacheKeys.member(1), { id: 1, name: "John" });
      cache.set(cacheKeys.members(), []);

      invalidateCache.member(1);

      expect(cache.get(cacheKeys.member(1))).toBeNull();
      expect(cache.get(cacheKeys.members())).toBeNull();
    });

    it("should invalidate all cache", () => {
      cache.set("key1", "value1");
      cache.set("key2", "value2");

      invalidateCache.all();

      expect(cache.get("key1")).toBeNull();
      expect(cache.get("key2")).toBeNull();
    });
  });

  describe("Circuit Breaker", () => {
    it("should execute function when circuit is closed", async () => {
      const breaker = new CircuitBreaker(3, 1000);
      const fn = async () => "success";

      const result = await breaker.execute(fn);

      expect(result).toBe("success");
      expect(breaker.getState()).toBe("CLOSED");
    });

    it("should open circuit after threshold failures", async () => {
      const breaker = new CircuitBreaker(2, 1000);
      const failFn = async () => {
        throw new Error("Failed");
      };

      try {
        await breaker.execute(failFn);
      } catch {}

      try {
        await breaker.execute(failFn);
      } catch {}

      expect(breaker.getState()).toBe("OPEN");
    });

    it("should reject requests when circuit is open", async () => {
      const breaker = new CircuitBreaker(1, 1000);
      const failFn = async () => {
        throw new Error("Failed");
      };

      try {
        await breaker.execute(failFn);
      } catch {}

      await expect(breaker.execute(failFn)).rejects.toThrow("Circuit breaker is OPEN");
    });

    it("should transition to half-open after timeout", async () => {
      const breaker = new CircuitBreaker(1, 100);
      const failFn = async () => {
        throw new Error("Failed");
      };

      try {
        await breaker.execute(failFn);
      } catch {}

      expect(breaker.getState()).toBe("OPEN");

      // Wait for reset timeout
      await new Promise((resolve) => setTimeout(resolve, 150));

      const successFn = async () => "recovered";
      const result = await breaker.execute(successFn);

      expect(result).toBe("recovered");
      expect(breaker.getState()).toBe("CLOSED");
    });
  });

  describe("Retry with Backoff", () => {
    it("should succeed on first attempt", async () => {
      const fn = async () => "success";
      const result = await retryWithBackoff(fn, 3, 10);

      expect(result).toBe("success");
    });

    it("should retry on failure", async () => {
      let attempts = 0;
      const fn = async () => {
        attempts++;
        if (attempts < 2) throw new Error("Failed");
        return "success";
      };

      const result = await retryWithBackoff(fn, 3, 10);

      expect(result).toBe("success");
      expect(attempts).toBe(2);
    });

    it("should throw after max retries", async () => {
      const fn = async () => {
        throw new Error("Always fails");
      };

      await expect(retryWithBackoff(fn, 2, 10)).rejects.toThrow("Always fails");
    });
  });

  describe("Fallback", () => {
    it("should use primary function when successful", async () => {
      const primary = async () => "primary";
      const fallback = async () => "fallback";

      const result = await withFallback(primary, fallback);

      expect(result).toBe("primary");
    });

    it("should use fallback when primary fails", async () => {
      const primary = async () => {
        throw new Error("Primary failed");
      };
      const fallback = async () => "fallback";

      const result = await withFallback(primary, fallback);

      expect(result).toBe("fallback");
    });

    it("should support sync fallback", async () => {
      const primary = async () => {
        throw new Error("Primary failed");
      };
      const fallback = () => "sync fallback";

      const result = await withFallback(primary, fallback);

      expect(result).toBe("sync fallback");
    });
  });

  describe("Performance Monitoring", () => {
    it("should track cache cleanup", () => {
      cache.set("key1", "value1", 1); // 1 second TTL
      cache.set("key2", "value2", 3600);

      // Wait for first key to expire
      setTimeout(() => {
        cache.cleanup();
        expect(cache.get("key1")).toBeNull();
        expect(cache.get("key2")).not.toBeNull();
      }, 1100);
    });

    it("should report cache statistics", () => {
      cache.set("key1", "value1");
      cache.get("key1");
      cache.get("key1");

      const stats = cache.getStats();

      expect(stats.hits).toBeGreaterThan(0);
      expect(stats.size).toBeGreaterThan(0);
      expect(stats.hitRate).toBeDefined();
    });
  });
});
