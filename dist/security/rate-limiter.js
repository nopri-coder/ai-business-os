"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimiter = void 0;
const memoryStore = new Map();
class RateLimiter {
    limit(key, maxRequests = 20, windowMs = 60_000) {
        const now = Date.now();
        const record = memoryStore.get(key);
        if (!record || now > record.resetAt) {
            memoryStore.set(key, {
                count: 1,
                resetAt: now + windowMs
            });
            return true;
        }
        if (record.count >= maxRequests) {
            return false;
        }
        record.count += 1;
        memoryStore.set(key, record);
        return true;
    }
}
exports.RateLimiter = RateLimiter;
