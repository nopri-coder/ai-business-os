import { redis } from "../../config/redis";

/**
 * =====================================================
 * IDEMPOTENCY + LOCKING ENGINE (DISTRIBUTED SAFE)
 * =====================================================
 */
export class IdempotencyGuard {
  private prefix = "wa:idempotency:";

  private key(businessId: string, messageId: string) {
    return `${this.prefix}${businessId}:${messageId}`;
  }

  /**
   * Check if message already processed
   */
  async isProcessed(
    businessId: string,
    messageId: string
  ): Promise<boolean> {
    const key = this.key(businessId, messageId);

    const exists = await redis.get(key);

    return exists === "1";
  }

  /**
   * Mark processed (24h TTL)
   */
  async markProcessed(
    businessId: string,
    messageId: string
  ) {
    const key = this.key(businessId, messageId);

    await redis.set(key, "1", "EX", 60 * 60 * 24);
  }

  /**
   * Acquire distributed lock (SAFE CONCURRENCY CONTROL)
   */
  async acquireLock(
    businessId: string,
    messageId: string
  ): Promise<boolean> {
    const key = `${this.key(businessId, messageId)}:lock`;

    const result = await redis.set(key,"1","EX",30,"NX");

    return result === "OK";
  }

  /**
   * Release lock (optional cleanup)
   */
  async releaseLock(
    businessId: string,
    messageId: string
  ) {
    const key = `${this.key(businessId, messageId)}:lock`;
    await redis.del(key);
  }
}