"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RateLimiter = void 0;
const redis_1 = require("../config/redis");
class RateLimiter {
    window = 60; // seconds
    limit = 30; // requests per minute
    async check(businessId) {
        const key = `rate:${businessId}`;
        const current = await redis_1.redis.incr(key);
        if (current === 1) {
            await redis_1.redis.expire(key, this.window);
        }
        if (current > this.limit) {
            throw new Error("RATE_LIMIT_EXCEEDED");
        }
        return true;
    }
}
exports.RateLimiter = RateLimiter;
