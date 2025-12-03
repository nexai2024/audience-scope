// Comprehensive retry utilities for API calls and async operations

export interface RetryOptions {
  maxAttempts?: number;
  baseDelay?: number;
  maxDelay?: number;
  backoffFactor?: number;
  jitter?: boolean;
  retryCondition?: (error: any) => boolean;
  onRetry?: (attempt: number, error: any) => void;
  shouldRetry?: (error: any) => boolean;
}

export interface RetryResult<T> {
  data: T;
  attempts: number;
  totalDuration: number;
  lastError?: any;
}

// Default retry configuration
const DEFAULT_OPTIONS: Required<RetryOptions> = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 30000,
  backoffFactor: 2,
  jitter: true,
  retryCondition: (error) => {
    // Default retry conditions
    if (!error) return false;

    // Retry network errors
    if (error.name === 'NetworkError' || error.code === 'NETWORK_ERROR') {
      return true;
    }

    // Retry timeout errors
    if (error.name === 'TimeoutError' || error.code === 'TIMEOUT') {
      return true;
    }

    // Retry specific HTTP status codes
    if (error.status) {
      const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
      return retryableStatusCodes.includes(error.status);
    }

    // Retry specific error messages
    const retryablePatterns = [
      /network/i,
      /timeout/i,
      /connection/i,
      /temporary/i,
      /retry/i,
      /rate.?limit/i,
      /ECONNRESET/i,
      /ENOTFOUND/i,
      /ETIMEDOUT/i,
    ];

    return retryablePatterns.some(pattern =>
      pattern.test(error.message || error.toString())
    );
  },
  onRetry: () => {},
  shouldRetry: (error) => true, // Override retryCondition if provided
};

// Calculate delay with exponential backoff and optional jitter
const calculateDelay = (
  attempt: number,
  baseDelay: number,
  backoffFactor: number,
  maxDelay: number,
  jitter: boolean
): number => {
  let delay = baseDelay * Math.pow(backoffFactor, attempt - 1);

  // Apply maximum delay limit
  delay = Math.min(delay, maxDelay);

  // Add jitter to prevent thundering herd
  if (jitter) {
    const jitterRange = delay * 0.1;
    delay = delay - jitterRange + Math.random() * jitterRange * 2;
  }

  return Math.max(delay, 0);
};

// Main retry function
export const retry = async <T>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<RetryResult<T>> => {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const startTime = Date.now();
  let lastError: any;

  for (let attempt = 1; attempt <= opts.maxAttempts; attempt++) {
    try {
      const data = await fn();
      const totalDuration = Date.now() - startTime;

      return {
        data,
        attempts: attempt,
        totalDuration,
      };
    } catch (error) {
      lastError = error;

      // Check if we should retry
      const shouldRetryCondition = opts.shouldRetry ? opts.shouldRetry(error) : opts.retryCondition(error);

      if (attempt === opts.maxAttempts || !shouldRetryCondition) {
        const totalDuration = Date.now() - startTime;
        throw new Error(`Operation failed after ${attempt} attempt(s): ${error.message || error}`);
      }

      // Calculate delay before next attempt
      const delay = calculateDelay(
        attempt,
        opts.baseDelay,
        opts.backoffFactor,
        opts.maxDelay,
        opts.jitter
      );

      // Call retry callback
      opts.onRetry(attempt, error);

      // Wait before retrying
      await sleep(delay);
    }
  }

  const totalDuration = Date.now() - startTime;
  throw new Error(`Operation failed after ${opts.maxAttempts} attempts: ${lastError?.message || lastError}`);
};

// Retry with timeout
export const retryWithTimeout = async <T>(
  fn: () => Promise<T>,
  timeout: number,
  options: RetryOptions = {}
): Promise<RetryResult<T>> => {
  return retry(
    async () => {
      return Promise.race([
        fn(),
        new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error('Operation timed out')), timeout);
        }),
      ]);
    },
    options
  );
};

// Retry for multiple operations in parallel
export const retryParallel = async <T>(
  operations: Array<() => Promise<T>>,
  options: RetryOptions = {}
): Promise<RetryResult<T>[]> => {
  const promises = operations.map(op => retry(op, options));
  return Promise.all(promises);
};

// Rate limiter for retry operations
export class RateLimiter {
  private tokens: number;
  private refillRate: number;
  private maxTokens: number;
  private lastRefill: number;

  constructor(maxTokens: number, refillRateMs: number) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.refillRate = refillRateMs;
    this.lastRefill = Date.now();
  }

  async acquire(): Promise<void> {
    this.refill();

    if (this.tokens >= 1) {
      this.tokens -= 1;
      return;
    }

    // Wait for token refill
    const waitTime = this.refillRate - (Date.now() - this.lastRefill);
    if (waitTime > 0) {
      await sleep(waitTime);
      this.refill();
      this.tokens -= 1;
    }
  }

  private refill(): void {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const tokensToAdd = Math.floor(timePassed / this.refillRate);

    if (tokensToAdd > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
      this.lastRefill = now;
    }
  }
}

// Circuit breaker for preventing cascading failures
export class CircuitBreaker {
  private failureCount: number = 0;
  private lastFailureTime: number = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private threshold: number = 5,
    private timeout: number = 60000, // 1 minute
    private resetTimeout: number = 30000 // 30 seconds
  ) {}

  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime < this.resetTimeout) {
        throw new Error('Circuit breaker is OPEN');
      } else {
        this.state = 'HALF_OPEN';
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
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.threshold) {
      this.state = 'OPEN';
    }
  }

  getState(): string {
    return this.state;
  }

  reset(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
    this.lastFailureTime = 0;
  }
}

// Utility sleep function
const sleep = (ms: number): Promise<void> => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Retry wrapper for common API operations
export const withRetry = <T>(
  apiCall: () => Promise<T>,
  operationName: string = 'API call',
  options: Partial<RetryOptions> = {}
) => {
  const opts: RetryOptions = {
    ...DEFAULT_OPTIONS,
    ...options,
    onRetry: (attempt, error) => {
      console.warn(`${operationName} failed (attempt ${attempt}):`, error.message);
      options.onRetry?.(attempt, error);
    },
  };

  return retry(apiCall, opts);
};

// Specialized retry functions for different types of operations

export const retryApiCall = <T>(
  apiCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  return withRetry(apiCall, 'API call', {
    maxAttempts: 5,
    baseDelay: 2000,
    backoffFactor: 2,
    ...options,
  });
};

export const retryAICall = <T>(
  aiCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  return withRetry(aiCall, 'AI call', {
    maxAttempts: 3,
    baseDelay: 5000,
    backoffFactor: 2,
    maxDelay: 60000,
    ...options,
  });
};

export const retryDatabaseCall = <T>(
  dbCall: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  return withRetry(dbCall, 'Database call', {
    maxAttempts: 3,
    baseDelay: 1000,
    backoffFactor: 1.5,
    ...options,
  });
};

export const retryExternalServiceCall = <T>(
  serviceCall: () => Promise<T>,
  serviceName: string,
  options: Partial<RetryOptions> = {}
): Promise<RetryResult<T>> => {
  return withRetry(serviceCall, `${serviceName} service call`, {
    maxAttempts: 4,
    baseDelay: 3000,
    backoffFactor: 2,
    maxDelay: 45000,
    ...options,
  });
};

// Health check with retry
export const healthCheck = async (
  checkFunction: () => Promise<boolean>,
  options: RetryOptions = {}
): Promise<{ healthy: boolean; attempts: number; duration: number }> => {
  try {
    const result = await retry(checkFunction, {
      maxAttempts: 3,
      baseDelay: 1000,
      ...options,
    });

    return {
      healthy: true,
      attempts: result.attempts,
      duration: result.totalDuration,
    };
  } catch (error) {
    return {
      healthy: false,
      attempts: options.maxAttempts || 3,
      duration: 0,
    };
  }
};

// Exponential backoff calculator for external use
export const calculateBackoff = (
  attempt: number,
  baseDelay: number = 1000,
  backoffFactor: number = 2,
  maxDelay: number = 30000,
  jitter: boolean = true
): number => {
  return calculateDelay(attempt, baseDelay, backoffFactor, maxDelay, jitter);
};