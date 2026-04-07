/**
 * Enterprise Error Handling & Logging
 * Implements structured logging, error tracking, and graceful degradation
 */

import fs from "fs";
import path from "path";

/**
 * Log levels
 */
export enum LogLevel {
  DEBUG = "DEBUG",
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  CRITICAL = "CRITICAL",
}

/**
 * Structured logger
 */
export class Logger {
  private logDir = path.join(process.cwd(), "logs");
  private isDevelopment = process.env.NODE_ENV === "development";

  constructor() {
    // Create logs directory if it doesn't exist
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private formatMessage(level: LogLevel, message: string, data?: any): string {
    const timestamp = new Date().toISOString();
    const dataStr = data ? ` | ${JSON.stringify(data)}` : "";
    return `[${timestamp}] [${level}] ${message}${dataStr}`;
  }

  private writeToFile(level: LogLevel, message: string): void {
    const filename = path.join(this.logDir, `${level.toLowerCase()}-${this.getDateString()}.log`);

    fs.appendFileSync(filename, message + "\n", { encoding: "utf-8" });
  }

  private getDateString(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;
  }

  debug(message: string, data?: any): void {
    const formatted = this.formatMessage(LogLevel.DEBUG, message, data);
    if (this.isDevelopment) {
      console.log(formatted);
    }
    this.writeToFile(LogLevel.DEBUG, formatted);
  }

  info(message: string, data?: any): void {
    const formatted = this.formatMessage(LogLevel.INFO, message, data);
    console.log(formatted);
    this.writeToFile(LogLevel.INFO, formatted);
  }

  warn(message: string, data?: any): void {
    const formatted = this.formatMessage(LogLevel.WARN, message, data);
    console.warn(formatted);
    this.writeToFile(LogLevel.WARN, formatted);
  }

  error(message: string, error?: Error | any, data?: any): void {
    const errorData = {
      ...data,
      ...(error && {
        errorMessage: error.message,
        errorStack: error.stack,
      }),
    };

    const formatted = this.formatMessage(LogLevel.ERROR, message, errorData);
    console.error(formatted);
    this.writeToFile(LogLevel.ERROR, formatted);
  }

  critical(message: string, error?: Error | any, data?: any): void {
    const errorData = {
      ...data,
      ...(error && {
        errorMessage: error.message,
        errorStack: error.stack,
      }),
    };

    const formatted = this.formatMessage(LogLevel.CRITICAL, message, errorData);
    console.error(formatted);
    this.writeToFile(LogLevel.CRITICAL, formatted);

    // TODO: Send alert to monitoring service (e.g., Sentry, PagerDuty)
  }
}

export const logger = new Logger();

/**
 * Custom error classes
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: any) {
    super(400, message, "VALIDATION_ERROR", details);
    this.name = "ValidationError";
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication failed") {
    super(401, message, "AUTH_ERROR");
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends AppError {
  constructor(message: string = "Access denied") {
    super(403, message, "AUTHZ_ERROR");
    this.name = "AuthorizationError";
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id?: string | number) {
    const message = id ? `${resource} with ID ${id} not found` : `${resource} not found`;
    super(404, message, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, details?: any) {
    super(409, message, "CONFLICT", details);
    this.name = "ConflictError";
  }
}

export class RateLimitError extends AppError {
  constructor(message: string = "Too many requests") {
    super(429, message, "RATE_LIMIT");
    this.name = "RateLimitError";
  }
}

export class InternalError extends AppError {
  constructor(message: string = "Internal server error", details?: any) {
    super(500, message, "INTERNAL_ERROR", details);
    this.name = "InternalError";
  }
}

/**
 * Error handler middleware
 */
export function handleError(error: any): { statusCode: number; message: string; code?: string } {
  logger.error("Error occurred", error);

  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      message: error.message,
      code: error.code,
    };
  }

  if (error instanceof SyntaxError) {
    return {
      statusCode: 400,
      message: "Invalid request format",
      code: "SYNTAX_ERROR",
    };
  }

  // Default to 500 error
  return {
    statusCode: 500,
    message: "Internal server error",
    code: "INTERNAL_ERROR",
  };
}

/**
 * Graceful degradation utilities
 */
export class CircuitBreaker {
  private failureCount = 0;
  private lastFailureTime: number | null = null;
  private state: "CLOSED" | "OPEN" | "HALF_OPEN" = "CLOSED";

  constructor(
    private failureThreshold: number = 5,
    private resetTimeoutMs: number = 60000
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "OPEN") {
      if (Date.now() - (this.lastFailureTime || 0) > this.resetTimeoutMs) {
        this.state = "HALF_OPEN";
        logger.info("Circuit breaker entering HALF_OPEN state");
      } else {
        throw new Error("Circuit breaker is OPEN");
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    if (this.state === "HALF_OPEN") {
      this.state = "CLOSED";
      logger.info("Circuit breaker entering CLOSED state");
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold) {
      this.state = "OPEN";
      logger.warn("Circuit breaker entering OPEN state", {
        failureCount: this.failureCount,
      });
    }
  }

  getState(): string {
    return this.state;
  }
}

/**
 * Retry logic with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelayMs: number = 100
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;
      const delayMs = initialDelayMs * Math.pow(2, attempt);
      logger.warn(`Retry attempt ${attempt + 1}/${maxRetries} after ${delayMs}ms`, {
        error: lastError.message,
      });
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError || new Error("Max retries exceeded");
}

/**
 * Timeout wrapper
 */
export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number = 30000,
  timeoutMessage: string = "Operation timed out"
): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(timeoutMessage)), timeoutMs)
    ),
  ]);
}

/**
 * Fallback value provider
 */
export async function withFallback<T>(
  primaryFn: () => Promise<T>,
  fallbackFn: () => Promise<T> | T
): Promise<T> {
  try {
    return await primaryFn();
  } catch (error) {
    logger.warn("Primary operation failed, using fallback", { error: (error as Error).message });
    return await Promise.resolve(fallbackFn());
  }
}

console.log("[ERROR] Error handling and logging initialized");
