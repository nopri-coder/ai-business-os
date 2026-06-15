"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whatsappQueue = void 0;
exports.enqueueMessage = enqueueMessage;
const bullmq_1 = require("bullmq");
const redis_1 = require("../config/redis");
exports.whatsappQueue = new bullmq_1.Queue("whatsapp-ingestion", {
    connection: redis_1.redis,
});
async function enqueueMessage(msg) {
    return exports.whatsappQueue.add("incoming-message", msg, {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 2000,
        },
        removeOnComplete: true,
    });
}
