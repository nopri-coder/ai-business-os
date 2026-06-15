"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = void 0;
const ai_queue_1 = require("../queue/ai.queue");
const database_1 = require("../config/database");
const crypto_1 = __importDefault(require("crypto"));
class AIService {
    async generate({ businessId, prompt, traceId, }) {
        const finalTraceId = traceId || crypto_1.default.randomUUID();
        const jobRecord = await database_1.db.query(`
  INSERT INTO ai_jobs (
    business_id,
    provider,
    prompt,
    status
  )
  VALUES (
    $1,
    'openai',
    $2,
    'queued'
  )
  RETURNING id
  `, [businessId, prompt]);
        const dbJobId = jobRecord.rows[0].id;
        const queueJob = await ai_queue_1.aiQueue.add("ai-task", {
            dbJobId,
            businessId,
            prompt,
            traceId: finalTraceId,
        }, {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 2000,
            },
            removeOnComplete: true,
        });
        return {
            queueJob,
            dbJobId,
        };
    }
}
exports.AIService = AIService;
