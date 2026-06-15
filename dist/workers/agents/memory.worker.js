"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.memoryWorker = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("../../config/redis");
/**
 * =====================================================
 * MEMORY AGENT NODE (V7 SWARM CELL)
 * =====================================================
 */
exports.memoryWorker = new bullmq_1.Worker("memory-agent", async (job) => {
    const { input, businessId } = job.data;
    console.log("🧠 MEMORY AGENT PROCESSING");
    // simulate vector retrieval (replace with pgvector later)
    const memoryResult = {
        businessId,
        input,
        embeddings: [0.12, 0.55, 0.91],
        context: `MEMORY_CONTEXT:${input}`,
    };
    return memoryResult;
}, {
    connection: redis_1.redis,
    concurrency: 5,
});
exports.memoryWorker.on("ready", () => {
    console.log("🧠 MEMORY AGENT ONLINE");
});
