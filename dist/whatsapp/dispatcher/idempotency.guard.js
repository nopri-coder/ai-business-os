"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdempotencyGuard = void 0;
const redis_1 = require("../../config/redis");
/**
 * =====================================================
 * IDEMPOTENCY + LOCKING ENGINE (DISTRIBUTED SAFE)
 * =====================================================
 */
class IdempotencyGuard {
    prefix = "wa:idempotency:";
    key(businessId, messageId) {
        return `${this.prefix}${businessId}:${messageId}`;
    }
    /**
     * Check if message already processed
     */
    async isProcessed(businessId, messageId) {
        const key = this.key(businessId, messageId);
        const exists = await redis_1.redis.get(key);
        return exists === "1";
    }
    /**
     * Mark processed (24h TTL)
     */
    async markProcessed(businessId, messageId) {
        const key = this.key(businessId, messageId);
        await redis_1.redis.set(key, "1", "EX", 60 * 60 * 24);
    }
    /**
     * Acquire distributed lock (SAFE CONCURRENCY CONTROL)
     */
    async acquireLock(businessId, messageId) {
        const key = `${this.key(businessId, messageId)}:lock`;
        const result = await redis_1.redis.set(key, "1", "EX", 30, "NX");
        return result === "OK";
    }
    /**
     * Release lock (optional cleanup)
     */
    async releaseLock(businessId, messageId) {
        const key = `${this.key(businessId, messageId)}:lock`;
        await redis_1.redis.del(key);
    }
}
exports.IdempotencyGuard = IdempotencyGuard;
