import { Worker } from "bullmq";
import { redis } from "../config/redis";
import { randomUUID } from "crypto";

import { AIRouter } from "../ai/router";
import { KeyRotationEngine } from "../ai/engines/key-rotation.engine";

import { CostService } from "../services/cost.service";
import { BillingService } from "../services/billing.service";
import { CacheService } from "../services/cache.service";
import { BusinessAIConfigService } from "../services/business-ai-config.service";
import { ContextBuilderService } from "../services/context-builder.service";

import { AIJobRepository } from "../repositories/ai-job.repository";

import { io } from "../realtime/ws.server";

import { PromptFirewall } from "../ai/security/prompt.firewall";
import { OutputSanitizer } from "../ai/safety/output.sanitizer";
import { PolicyEngine } from "../ai/safety/policy.engine";
import { TenantLeakDetector } from "../ai/safety/tenant.leak.detector";

import { FraudEngine } from "../ai/fraud/fraud.engine";
import { QuotaGuard } from "../ai/quota/quota.guard";
import { RateLimiter } from "../rate-limit/rate.limiter";

import {
  setTrace,
  clearTrace,
} from "../observability/trace.context";

import { LoggerService } from "../observability/logger.service";
import { MetricsService } from "../observability/metrics.service";

import {
  setTenant,
  clearTenant,
} from "../core/tenant.context";

import {
  setDbTenant,
  clearDbTenant,
} from "../config/database";

// =====================================================
// SINGLETONS
// =====================================================

const router = new AIRouter();
const keyEngine = new KeyRotationEngine();

const costService = new CostService();
const billingService = new BillingService();
const cacheService = new CacheService();

const configService =
  new BusinessAIConfigService();

const contextBuilder =
  new ContextBuilderService();

const jobRepo =
  new AIJobRepository();

const firewall =
  new PromptFirewall();

const sanitizer =
  new OutputSanitizer();

const policy =
  new PolicyEngine();

const leakDetector =
  new TenantLeakDetector();

const fraudEngine =
  new FraudEngine();

const quotaGuard =
  new QuotaGuard();

const rateLimiter =
  new RateLimiter();

const logger =
  new LoggerService();

const metrics =
  new MetricsService();

// =====================================================
// TEMP IDEMPOTENCY CACHE
// PRODUCTION:
// Ganti Redis SETNX
// =====================================================

const jobDedupCache =
  new Set<string>();

// =====================================================
// WORKER
// =====================================================

export const aiWorker = new Worker(
  "ai-queue",

  async (job) => {

    const {
      businessId,
      customerId,
      message,
      provider,
      conversationId,
      requestId,
    } = job.data;

    const traceId =
      requestId || randomUUID();

    let jobRecord: any = null;

    try {

      // =================================================
      // IDEMPOTENCY
      // =================================================

      const dedupKey =
        String(job.id);

      if (jobDedupCache.has(dedupKey)) {

        logger.log(
          "JOB_DUPLICATE_SKIPPED",
          { jobId: dedupKey }
        );

        return;
      }

      jobDedupCache.add(dedupKey);

      // =================================================
      // TRACE
      // =================================================

      setTrace({
        requestId: traceId,
        businessId,
        customerId,
        conversationId,
        jobId: dedupKey,
      });

      setTenant({
        businessId,
        customerId,
        conversationId,
        requestId: traceId,
      });

      await setDbTenant(
        businessId
      );

      logger.log(
        "WORKER_STARTED",
        {
          jobId: dedupKey,
          businessId,
        }
      );

      // =================================================
      // FRAUD
      // =================================================

      const fraud =
        await fraudEngine.detect(
          businessId,
          message
        );

      if (fraud.blocked) {
        throw new Error(
          fraud.reason
        );
      }

      // =================================================
      // RATE LIMIT
      // =================================================

      await rateLimiter.check(
        businessId
      );

      // =================================================
      // QUOTA
      // =================================================

      await quotaGuard.checkLimit(
        businessId
      );

      // =================================================
      // CONFIG
      // =================================================

      const config =
        await configService.getByBusinessId(
          businessId
        );

      if (!config) {
        throw new Error(
          "CONFIG_NOT_FOUND"
        );
      }

      // =================================================
      // API KEY
      // =================================================

      const key =
        await keyEngine.getNextKey(
          provider
        );

      if (!key) {
        throw new Error(
          "NO_API_KEY_AVAILABLE"
        );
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

      if (io) {
        io.to(businessId).emit(
          "job-update",
          {
            jobId: dedupKey,
            status: "processing",
          }
        );
      }

      // =================================================
      // INPUT FIREWALL
      // =================================================

      const safeInput =
        firewall.enforce(
          message
        );

      // =================================================
      // CONTEXT
      // =================================================

      const context =
        await contextBuilder.build(
          businessId,
          customerId,
          safeInput.input
        );

      // =================================================
      // AI REQUEST
      // =================================================

      const result =
        await router.route(
          provider,
          context,
          key.api_key,
          config.model
        );

      if (
        !result ||
        !result.response
      ) {
        throw new Error(
          "AI_RESPONSE_EMPTY"
        );
      }

      // =================================================
      // POLICY
      // =================================================

      const policyCheck =
        policy.evaluate(
          result.response
        );

      if (!policyCheck.allowed) {
        throw new Error(
          policyCheck.reason ||
          "POLICY_BLOCKED"
        );
      }

      // =================================================
      // SANITIZE
      // =================================================

      const safeOutput =
        sanitizer.sanitize(
          result.response
        );

      leakDetector.detectCrossTenantLeak(
        safeOutput,
        businessId
      );

      // =================================================
      // COST
      // =================================================

      const cost =
        await costService.logCost({
          businessId,
          provider:
            result.provider,
          keyId: key.id,
          tokens:
            typeof context === "string"
              ? context.length
              : JSON.stringify(
                  context
                ).length,
        });

      metrics.recordCost(
        businessId,
        cost
      );

      metrics.recordUsage(
        businessId
      );

      // =================================================
      // BILLING
      // =================================================

      await billingService.addUsage(
        businessId,
        cost
      );

      // =================================================
      // CACHE
      // =================================================

      const cacheKey =
        `${businessId}:${customerId}:${conversationId ?? "none"}`;

      await cacheService.set(
        cacheKey,
        businessId,
        {
          provider:
            result.provider,
          model:
            config.model,
          aiResponse:
            safeOutput,
          cost,
        }
      );

      // =================================================
      // QUOTA INCREMENT
      // =================================================

      await quotaGuard.incrementUsage(
        businessId
      );

      // =================================================
      // COMPLETE
      // =================================================

      await jobRepo.updateStatus({
        id: dedupKey,
        status: "completed",
        response: safeOutput,
        cost,
      });

      if (io) {
        io.to(businessId).emit(
          "job-update",
          {
            jobId: dedupKey,
            status: "completed",
            response:
              safeOutput,
            cost,
          }
        );
      }

      logger.log(
        "JOB_COMPLETED",
        {
          jobId: dedupKey,
          cost,
        }
      );

      return {
        provider:
          result.provider,
        response:
          safeOutput,
      };

    } catch (err) {

      logger.error(
        "JOB_FAILED",
        err
      );

      if (jobRecord) {

        await jobRepo.updateStatus({
          id: jobRecord.id,
          status: "failed",
        });

      }

      if (io) {

        io.to(businessId).emit(
          "job-update",
          {
            jobId: String(job.id),
            status: "failed",
          }
        );

      }

      throw err;

    } finally {

      jobDedupCache.delete(
        String(job.id)
      );

      clearTenant();

      await clearDbTenant();

      clearTrace();
    }
  },

{
  connection:
    redis as any,
  concurrency: 5,
}
);
