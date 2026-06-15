"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiGateway = aiGateway;
const crypto_1 = require("crypto");
// ==========================
// QUEUE
// ==========================
const ai_queue_1 = require("../queue/ai.queue");
// ==========================
// SECURITY LAYER
// ==========================
const prompt_firewall_1 = require("../ai/security/prompt.firewall");
const rate_limiter_1 = require("../rate-limit/rate.limiter");
const quota_guard_1 = require("../ai/quota/quota.guard");
const fraud_engine_1 = require("../ai/fraud/fraud.engine");
// ==========================
// OBSERVABILITY
// ==========================
const trace_context_1 = require("../observability/trace.context");
const logger_service_1 = require("../observability/logger.service");
// ==========================
// SERVICES
// ==========================
const firewall = new prompt_firewall_1.PromptFirewall();
const rateLimiter = new rate_limiter_1.RateLimiter();
const quotaGuard = new quota_guard_1.QuotaGuard();
const fraudEngine = new fraud_engine_1.FraudEngine();
const logger = new logger_service_1.LoggerService();
/**
 * ==========================
 * AI GATEWAY (OPENAI-STYLE CONTROL PLANE)
 * ==========================
 */
async function aiGateway(req, res) {
    try {
        const { businessId, customerId, message, provider, conversationId, messageId, } = req.body;
        // ==========================
        // TRACE ID (GLOBAL OBSERVABILITY)
        // ==========================
        const requestId = (0, crypto_1.randomUUID)();
        (0, trace_context_1.setTrace)({
            requestId,
            businessId,
            customerId,
            conversationId,
        });
        logger.log("GATEWAY_REQUEST_RECEIVED", { requestId });
        // ==========================
        // BASIC VALIDATION
        // ==========================
        if (!businessId || !message) {
            return res.status(400).json({
                error: "INVALID_REQUEST",
            });
        }
        // ==========================
        // FRAUD CHECK (EDGE LAYER)
        // ==========================
        const fraud = await fraudEngine.detect(businessId, message);
        if (fraud.blocked) {
            return res.status(403).json({
                error: "FRAUD_BLOCKED",
                reason: fraud.reason,
            });
        }
        // ==========================
        // RATE LIMIT (EDGE PROTECTION)
        // ==========================
        await rateLimiter.check(businessId);
        // ==========================
        // QUOTA PRE-CHECK (VERY IMPORTANT)
        // ==========================
        const allowed = await quotaGuard.checkLimit(businessId);
        if (!allowed) {
            return res.status(429).json({
                error: "QUOTA_EXCEEDED",
            });
        }
        // ==========================
        // PROMPT FIREWALL (INPUT SECURITY)
        // ==========================
        const safe = firewall.enforce(message);
        // ==========================
        // PUSH TO QUEUE (ASYNC EXECUTION)
        // ==========================
        const job = await (0, ai_queue_1.addAIJob)({
            businessId,
            customerId,
            message: safe.input,
            provider,
            conversationId,
            messageId,
            requestId,
            priority: 1,
        });
        logger.log("JOB_QUEUED", { jobId: job.id });
        // ==========================
        // RESPONSE (FAST ACK - OPENAI STYLE)
        // ==========================
        return res.status(202).json({
            success: true,
            jobId: job.id,
            requestId,
            status: "queued",
        });
    }
    catch (err) {
        logger.error("GATEWAY_ERROR", err);
        return res.status(500).json({
            error: "GATEWAY_FAILED",
        });
    }
}
