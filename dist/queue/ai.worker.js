"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiWorker = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("../config/redis");
const crypto_1 = require("crypto");
const router_1 = require("../ai/router");
const key_rotation_engine_1 = require("../ai/engines/key-rotation.engine");
const cost_service_1 = require("../services/cost.service");
const billing_service_1 = require("../services/billing.service");
const cache_service_1 = require("../services/cache.service");
const business_ai_config_service_1 = require("../services/business-ai-config.service");
const context_builder_service_1 = require("../services/context-builder.service");
const ai_job_repository_1 = require("../repositories/ai-job.repository");
const ws_server_1 = require("../realtime/ws.server");
const prompt_firewall_1 = require("../ai/security/prompt.firewall");
const output_sanitizer_1 = require("../ai/safety/output.sanitizer");
const policy_engine_1 = require("../ai/safety/policy.engine");
const tenant_leak_detector_1 = require("../ai/safety/tenant.leak.detector");
const fraud_engine_1 = require("../ai/fraud/fraud.engine");
const quota_guard_1 = require("../ai/quota/quota.guard");
const rate_limiter_1 = require("../rate-limit/rate.limiter");
const trace_context_1 = require("../observability/trace.context");
const logger_service_1 = require("../observability/logger.service");
const metrics_service_1 = require("../observability/metrics.service");
const tenant_context_1 = require("../core/tenant.context");
const database_1 = require("../config/database");
// =====================================================
// SINGLETONS
// =====================================================
const router = new router_1.AIRouter();
const keyEngine = new key_rotation_engine_1.KeyRotationEngine();
const costService = new cost_service_1.CostService();
const billingService = new billing_service_1.BillingService();
const cacheService = new cache_service_1.CacheService();
const configService = new business_ai_config_service_1.BusinessAIConfigService();
const contextBuilder = new context_builder_service_1.ContextBuilderService();
const jobRepo = new ai_job_repository_1.AIJobRepository();
const firewall = new prompt_firewall_1.PromptFirewall();
const sanitizer = new output_sanitizer_1.OutputSanitizer();
const policy = new policy_engine_1.PolicyEngine();
const leakDetector = new tenant_leak_detector_1.TenantLeakDetector();
const fraudEngine = new fraud_engine_1.FraudEngine();
const quotaGuard = new quota_guard_1.QuotaGuard();
const rateLimiter = new rate_limiter_1.RateLimiter();
const logger = new logger_service_1.LoggerService();
const metrics = new metrics_service_1.MetricsService();
// =====================================================
// TEMP IDEMPOTENCY CACHE
// PRODUCTION:
// Ganti Redis SETNX
// =====================================================
const jobDedupCache = new Set();
// =====================================================
// WORKER
// =====================================================
exports.aiWorker = new bullmq_1.Worker("ai-queue", async (job) => {
    const { businessId, customerId, message, provider, conversationId, requestId, } = job.data;
    const traceId = requestId || (0, crypto_1.randomUUID)();
    let jobRecord = null;
    try {
        // =================================================
        // IDEMPOTENCY
        // =================================================
        const dedupKey = String(job.id);
        if (jobDedupCache.has(dedupKey)) {
            logger.log("JOB_DUPLICATE_SKIPPED", { jobId: dedupKey });
            return;
        }
        jobDedupCache.add(dedupKey);
        // =================================================
        // TRACE
        // =================================================
        (0, trace_context_1.setTrace)({
            requestId: traceId,
            businessId,
            customerId,
            conversationId,
            jobId: dedupKey,
        });
        (0, tenant_context_1.setTenant)({
            businessId,
            customerId,
            conversationId,
            requestId: traceId,
        });
        await (0, database_1.setDbTenant)(businessId);
        logger.log("WORKER_STARTED", {
            jobId: dedupKey,
            businessId,
        });
        // =================================================
        // FRAUD
        // =================================================
        const fraud = await fraudEngine.detect(businessId, message);
        if (fraud.blocked) {
            throw new Error(fraud.reason);
        }
        // =================================================
        // RATE LIMIT
        // =================================================
        await rateLimiter.check(businessId);
        // =================================================
        // QUOTA
        // =================================================
        await quotaGuard.checkLimit(businessId);
        // =================================================
        // CONFIG
        // =================================================
        const config = await configService.getByBusinessId(businessId);
        if (!config) {
            throw new Error("CONFIG_NOT_FOUND");
        }
        // =================================================
        // API KEY
        // =================================================
        const key = await keyEngine.getNextKey(provider);
        if (!key) {
            throw new Error("NO_API_KEY_AVAILABLE");
        }
        // =================================================
        // CREATE JOB RECORD
        // =================================================
        jobRecord =
            await jobRepo.create({
                id: dedupKey,
                businessId,
                provider,
                prompt: message,
            });
        await jobRepo.updateStatus({
            id: dedupKey,
            status: "processing",
        });
        if (ws_server_1.io) {
            ws_server_1.io.to(businessId).emit("job-update", {
                jobId: dedupKey,
                status: "processing",
            });
        }
        // =================================================
        // INPUT FIREWALL
        // =================================================
        const safeInput = firewall.enforce(message);
        // =================================================
        // CONTEXT
        // =================================================
        const context = await contextBuilder.build(businessId, customerId, safeInput.input);
        // =================================================
        // AI REQUEST
        // =================================================
        const result = await router.route(provider, context, key.api_key, config.model);
        if (!result ||
            !result.response) {
            throw new Error("AI_RESPONSE_EMPTY");
        }
        // =================================================
        // POLICY
        // =================================================
        const policyCheck = policy.evaluate(result.response);
        if (!policyCheck.allowed) {
            throw new Error(policyCheck.reason ||
                "POLICY_BLOCKED");
        }
        // =================================================
        // SANITIZE
        // =================================================
        const safeOutput = sanitizer.sanitize(result.response);
        leakDetector.detectCrossTenantLeak(safeOutput, businessId);
        // =================================================
        // COST
        // =================================================
        const cost = await costService.logCost({
            businessId,
            provider: result.provider,
            keyId: key.id,
            tokens: typeof context === "string"
                ? context.length
                : JSON.stringify(context).length,
        });
        metrics.recordCost(businessId, cost);
        metrics.recordUsage(businessId);
        // =================================================
        // BILLING
        // =================================================
        await billingService.addUsage(businessId, cost);
        // =================================================
        // CACHE
        // =================================================
        const cacheKey = `${businessId}:${customerId}:${conversationId ?? "none"}`;
        await cacheService.set(cacheKey, businessId, {
            provider: result.provider,
            model: config.model,
            aiResponse: safeOutput,
            cost,
        });
        // =================================================
        // QUOTA INCREMENT
        // =================================================
        await quotaGuard.incrementUsage(businessId);
        // =================================================
        // COMPLETE
        // =================================================
        await jobRepo.updateStatus({
            id: dedupKey,
            status: "completed",
            response: safeOutput,
            cost,
        });
        if (ws_server_1.io) {
            ws_server_1.io.to(businessId).emit("job-update", {
                jobId: dedupKey,
                status: "completed",
                response: safeOutput,
                cost,
            });
        }
        logger.log("JOB_COMPLETED", {
            jobId: dedupKey,
            cost,
        });
        return {
            provider: result.provider,
            response: safeOutput,
        };
    }
    catch (err) {
        logger.error("JOB_FAILED", err);
        if (jobRecord) {
            await jobRepo.updateStatus({
                id: jobRecord.id,
                status: "failed",
            });
        }
        if (ws_server_1.io) {
            ws_server_1.io.to(businessId).emit("job-update", {
                jobId: String(job.id),
                status: "failed",
            });
        }
        throw err;
    }
    finally {
        jobDedupCache.delete(String(job.id));
        (0, tenant_context_1.clearTenant)();
        await (0, database_1.clearDbTenant)();
        (0, trace_context_1.clearTrace)();
    }
}, {
    connection: redis_1.redis,
    concurrency: 5,
});
