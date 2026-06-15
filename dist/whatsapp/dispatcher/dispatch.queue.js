"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DispatchQueue = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("../../config/redis");
/**
 * Multi-tier queue system for scale
 */
class DispatchQueue {
    high = new bullmq_1.Queue("whatsapp-high", {
        connection: redis_1.redis,
    });
    normal = new bullmq_1.Queue("whatsapp-normal", {
        connection: redis_1.redis,
    });
    bulk = new bullmq_1.Queue("whatsapp-bulk", {
        connection: redis_1.redis,
    });
    /**
     * Route message based on tenant priority
     */
    async add(job) {
        const queue = job.priority === "high"
            ? this.high
            : job.priority === "bulk"
                ? this.bulk
                : this.normal;
        await queue.add("whatsapp-job", job, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            removeOnComplete: true,
        });
    }
}
exports.DispatchQueue = DispatchQueue;
