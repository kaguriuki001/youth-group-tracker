/**
 * Enterprise Security Middleware
 * Implements OWASP Top 10 protections and best practices
 */

import express, { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import crypto from "crypto";

/**
 * Rate limiting middleware
 * Prevents brute force attacks and DDoS
 */
export const createRateLimiter = (
  windowMs: number = 15 * 60 * 1000, // 15 minutes
  maxRequests: number = 100
) => {
  return rateLimit({
    windowMs,
    max: maxRequests,
    message: "Too many requests, please try again later",
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req: Request) => req.path === "/health", // Skip health checks
    keyGenerator: (req: Request) => {
      // Use user ID if authenticated, otherwise use IP
      return ((req as any).user?.id?.toString()) || req.ip || "unknown";
    },
  });
};

/**
 * CSRF token generation and validation
 */
const csrfTokens = new Map<string, { token: string; createdAt: number }>();

export function generateCSRFToken(): string {
  const token = crypto.randomBytes(32).toString("hex");
  const sessionId = crypto.randomBytes(16).toString("hex");
  csrfTokens.set(sessionId, {
    token,
    createdAt: Date.now(),
  });
  return token;
}

export function validateCSRFToken(token: string, sessionId: string): boolean {
  const stored = csrfTokens.get(sessionId);
  if (!stored) return false;

  // Token valid for 1 hour
  if (Date.now() - stored.createdAt > 60 * 60 * 1000) {
    csrfTokens.delete(sessionId);
    return false;
  }

  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(stored.token));
}

/**
 * CSRF protection middleware
 */
export const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
  // Skip CSRF check for GET requests
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    return next();
  }

  const token = req.headers["x-csrf-token"] as string;
  const sessionId = (req as any).sessionID || req.cookies?.sessionId;

  if (!token || !sessionId || !validateCSRFToken(token, sessionId)) {
    return res.status(403).json({ error: "CSRF token validation failed" });
  }

  next();
};

/**
 * Input sanitization middleware
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction) => {
  const sanitize = (obj: any): any => {
    if (typeof obj === "string") {
      // Remove potential XSS vectors
      return obj
        .replace(/[<>]/g, "") // Remove angle brackets
        .replace(/javascript:/gi, "") // Remove javascript: protocol
        .replace(/on\w+=/gi, ""); // Remove event handlers
    }

    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }

    if (typeof obj === "object" && obj !== null) {
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitize(value);
      }
      return sanitized;
    }

    return obj;
  };

  req.body = sanitize(req.body);
  req.query = sanitize(req.query);
  req.params = sanitize(req.params);

  next();
};

/**
 * Security headers middleware
 */
export const securityHeaders = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"], // Tighten in production
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  frameguard: {
    action: "deny",
  },
  referrerPolicy: {
    policy: "strict-origin-when-cross-origin",
  },
});

/**
 * CORS configuration
 */
export const corsConfig = (allowedOrigins: string[] = []) => {
  return cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      // Allow requests with no origin (like mobile apps)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    maxAge: 86400, // 24 hours
  });
};

/**
 * API Key authentication
 */
const validApiKeys = new Map<string, { name: string; createdAt: number }>();

export function generateApiKey(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function registerApiKey(key: string, name: string): void {
  validApiKeys.set(key, {
    name,
    createdAt: Date.now(),
  });
  console.log(`[SECURITY] API Key registered: ${name}`);
}

export const apiKeyAuth = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = req.headers["x-api-key"] as string;

  if (!apiKey || !validApiKeys.has(apiKey)) {
    return res.status(401).json({ error: "Invalid API key" });
  }

  next();
};

/**
 * Request logging middleware
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 400 ? "ERROR" : "INFO";
    console.log(
      `[${level}] ${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`
    );
  });

  next();
};

/**
 * Error handling middleware
 */
export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error(`[ERROR] ${err.message}`, err.stack);

  // Don't leak error details in production
  const isDevelopment = process.env.NODE_ENV === "development";
  const message = isDevelopment ? err.message : "Internal server error";

  res.status(err.status || 500).json({
    error: message,
    ...(isDevelopment && { stack: err.stack }),
  });
};

/**
 * Request validation middleware
 */
export const validateContentType = (req: Request, res: Response, next: NextFunction) => {
  if (["POST", "PUT", "PATCH"].includes(req.method)) {
    const contentType = req.headers["content-type"];

    if (!contentType || !contentType.includes("application/json")) {
      return res.status(415).json({ error: "Content-Type must be application/json" });
    }
  }

  next();
};

/**
 * Audit logging
 */
export interface AuditLog {
  timestamp: Date;
  userId: number;
  action: string;
  resource: string;
  resourceId: string;
  changes: Record<string, any>;
  ipAddress: string;
  userAgent: string;
}

const auditLogs: AuditLog[] = [];

export function logAudit(
  userId: number,
  action: string,
  resource: string,
  resourceId: string,
  changes: Record<string, any>,
  req: Request
): void {
  const log: AuditLog = {
    timestamp: new Date(),
    userId,
    action,
    resource,
    resourceId,
    changes,
    ipAddress: req.ip || "unknown",
    userAgent: req.headers["user-agent"] || "unknown",
  };

  auditLogs.push(log);
  console.log(`[AUDIT] ${action} on ${resource}/${resourceId} by user ${userId}`);

  // TODO: In production, persist to database
}

export function getAuditLogs(
  userId?: number,
  resource?: string,
  limit: number = 100
): AuditLog[] {
  let filtered = auditLogs;

  if (userId) {
    filtered = filtered.filter((log) => log.userId === userId);
  }

  if (resource) {
    filtered = filtered.filter((log) => log.resource === resource);
  }

  return filtered.slice(-limit);
}

/**
 * Encryption utilities
 */
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString("hex");

export function encryptField(value: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-gcm", Buffer.from(ENCRYPTION_KEY, "hex"), iv);

  let encrypted = cipher.update(value, "utf8", "hex");
  encrypted += cipher.final("hex");

  const authTag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

export function decryptField(encrypted: string): string {
  const [ivHex, authTagHex, encryptedData] = encrypted.split(":");

  const iv = Buffer.from(ivHex, "hex");
  const authTag = Buffer.from(authTagHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-gcm", Buffer.from(ENCRYPTION_KEY, "hex"), iv);

  decipher.setAuthTag(authTag);

  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");

  return decrypted;
}

/**
 * Password hashing (use bcrypt in production)
 */
export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, hash: string): boolean {
  return hashPassword(password) === hash;
}

console.log("[SECURITY] Enterprise security middleware initialized");
