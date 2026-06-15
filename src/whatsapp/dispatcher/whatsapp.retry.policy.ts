/**
 * =====================================================
 * RETRY POLICY ENGINE (PRODUCTION SAFE)
 * =====================================================
 */

export class RetryPolicy {
  private retryableErrors = new Set([
    "WA_SEND_FAILED",
    "RATE_LIMIT",
    "NETWORK_ERROR",
    "TIMEOUT",
    "ECONNRESET",
    "ETIMEDOUT",
    "GEMINI_OVERLOAD",
    "AI_OVERLOADED",
  ]);

  private nonRetryableErrors = new Set([
    "INVALID_NUMBER",
    "TENANT_SUSPENDED",
    "AUTH_FAILED",
    "FORBIDDEN",
    "NO_PERMISSION",
  ]);

  /**
   * Decide retry eligibility
   */
  shouldRetry(error: any): boolean {
    const msg = error?.message || error?.code;
    if (!msg) return true; // unknown errors → retry safe default

    if (this.nonRetryableErrors.has(msg)) {
      return false;
    }

    return this.retryableErrors.has(msg);
  }

  /**
   * Exponential backoff with jitter (ANTI THUNDER STORM)
   */
  getDelay(attempt: number): number {
    const base = 500;
    const max = 10_000;

    const jitter = Math.random() * 200;
    const delay = base * Math.pow(2, attempt) + jitter;

    return Math.min(delay, max);
  }

  /**
   * Max retry limit
   */
  getMaxRetries(): number {
    return 5;
  }
}