"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheService = void 0;
const redis_1 = require("../config/redis");
class CacheService {
    ttl = 60 * 60; // 1 jam
    generateKey(businessId, message) {
        return `ai:${businessId}:${Buffer.from(message).toString("base64")}`;
    }
    async get(businessId, message) {
        const key = this.generateKey(businessId, message);
        const cached = await redis_1.redis.get(key);
        if (!cached)
            return null;
        return JSON.parse(cached);
    }
    async set(businessId, message, data) {
        const key = this.generateKey(businessId, message);
        await redis_1.redis.set(key, JSON.stringify(data), "EX", this.ttl);
    }
}
exports.CacheService = CacheService;
