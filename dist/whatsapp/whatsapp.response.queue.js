"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whatsappResponseQueue = void 0;
exports.enqueueResponse = enqueueResponse;
const bullmq_1 = require("bullmq");
const redis_1 = require("../config/redis");
exports.whatsappResponseQueue = new bullmq_1.Queue("whatsapp-response", {
    connection: redis_1.redis,
});
async function enqueueResponse(payload) {
    await exports.whatsappResponseQueue.add("send-response", payload, {
        attempts: 5,
        backoff: {
            type: "exponential",
            delay: 3000,
        },
        removeOnComplete: true,
    });
}
