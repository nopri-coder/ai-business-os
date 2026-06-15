"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiQueue = void 0;
exports.addAIJob = addAIJob;
const bullmq_1 = require("bullmq");
const crypto_1 = __importDefault(require("crypto"));
const redis_1 = __importDefault(require("../config/redis"));
exports.aiQueue = new bullmq_1.Queue("ai-queue", {
    connection: redis_1.default,
});
async function addAIJob(data) {
    if (!data.businessId ||
        !data.customerId) {
        throw new Error("INVALID_TENANT");
    }
    const jobKey = crypto_1.default
        .createHash("sha1")
        .update(`${data.businessId}:${data.customerId}:${data.message}`)
        .digest("hex");
    return exports.aiQueue.add("ai-job", data, {
        jobId: jobKey,
        priority: data.priority || 1,
        attempts: 3,
        backoff: {
            type: "exponential",
            delay: 2000,
        },
        removeOnComplete: 100,
        removeOnFail: 1000,
    });
}
