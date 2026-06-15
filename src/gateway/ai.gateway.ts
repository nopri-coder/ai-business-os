import { Request, Response } from "express";
import { randomUUID } from "crypto";

// ==========================
// QUEUE
// ==========================
import { addAIJob } from "../queue/ai.queue";

// ==========================
// SECURITY LAYER
// ==========================
import { PromptFirewall } from "../ai/security/prompt.firewall";
import { RateLimiter } from "../rate-limit/rate.limiter";
import { QuotaGuard } from "../ai/quota/quota.guard";
import { FraudEngine } from "../ai/fraud/fraud.engine";

// ==========================
// OBSERVABILITY
// ==========================
import { setTrace } from "../observability/trace.context";
import { LoggerService } from "../observability/logger.service";

// ==========================
// SERVICES
// ==========================
const firewall = new PromptFirewall();
const rateLimiter = new RateLimiter();
const quotaGuard = new QuotaGuard();
const fraudEngine = new FraudEngine();
const logger = new LoggerService();

/**
 * ==========================
 * AI GATEWAY (OPENAI-STYLE CONTROL PLANE)
 * ==========================
 */
export async function aiGateway(req: Request, res: Response) {
  try {
    const {
      businessId,
      customerId,
      message,
      provider,
      conversationId,
      messageId,
    } = req.body;

    // ==========================
    // TRACE ID (GLOBAL OBSERVABILITY)
    // ==========================
    const requestId = randomUUID();

    setTrace({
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
    const allowed =
  await quotaGuard.checkLimit(
    businessId
  );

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
    const job = await addAIJob({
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

  } catch (err: any) {
    logger.error("GATEWAY_ERROR", err);

    return res.status(500).json({
      error: "GATEWAY_FAILED",
    });
  }
}
