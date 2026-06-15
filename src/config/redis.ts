import IORedis from "ioredis";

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

export const redis = new IORedis({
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

redis.on("connect", () => {
  console.log("🟢 Redis connected");
});

redis.on("ready", () => {
  console.log("⚡ Redis ready for AI DAG + Queue system");
});

redis.on("error", (err) => {
  console.error("🔴 Redis error:", err.message);
});

redis.on("reconnecting", () => {
  console.log("🔄 Redis reconnecting...");
});

/**
 * =====================================================
 * GRACEFUL SHUTDOWN HANDLING
 * =====================================================
 */
process.on("SIGINT", async () => {
  console.log("Shutting down Redis connection...");
  await redis.quit();
});

export default redis;
