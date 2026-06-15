"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
const ioredis_1 = __importDefault(require("ioredis"));
/**
 * =====================================================
 * REDIS CORE CONNECTION (PRODUCTION GRADE)
 * =====================================================
 * - BullMQ compatible
 * - DAG state storage safe
 * - WhatsApp queue safe
 * - Auto recovery ready
 */
const redisHost = process.env.REDIS_HOST || "127.0.0.1";
const redisPort = Number(process.env.REDIS_PORT || 6379);
exports.redis = new ioredis_1.default({
    host: redisHost,
    port: redisPort,
    /**
     * =====================================================
     * BULLMQ REQUIREMENTS
     * =====================================================
     */
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    /**
     * =====================================================
     * CONNECTION RESILIENCE
     * =====================================================
     */
    retryStrategy(times) {
        const delay = Math.min(times * 50, 2000);
        return delay;
    },
    reconnectOnError(err) {
        const targetError = "READONLY";
        if (err.message.includes(targetError)) {
            return true;
        }
        return false;
    },
    /**
     * =====================================================
     * PERFORMANCE OPTIMIZATION
     * =====================================================
     */
    enableOfflineQueue: true,
    lazyConnect: false,
    keepAlive: 30000,
    /**
     * =====================================================
     * CONNECTION NAME (OBSERVABILITY)
     * =====================================================
     */
    connectionName: "ai-business-os-redis",
});
/**
 * =====================================================
 * REDIS EVENT MONITORING
 * =====================================================
 */
exports.redis.on("connect", () => {
    console.log("🟢 Redis connected");
});
exports.redis.on("ready", () => {
    console.log("⚡ Redis ready for AI DAG + Queue system");
});
exports.redis.on("error", (err) => {
    console.error("🔴 Redis error:", err.message);
});
exports.redis.on("reconnecting", () => {
    console.log("🔄 Redis reconnecting...");
});
/**
 * =====================================================
 * GRACEFUL SHUTDOWN HANDLING
 * =====================================================
 */
process.on("SIGINT", async () => {
    console.log("Shutting down Redis connection...");
    await exports.redis.quit();
});
exports.default = exports.redis;
