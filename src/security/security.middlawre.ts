import { Request, Response, NextFunction } from "express";
import { RateLimiter } from "./rate-limiter";
import { SpamDetector } from "./spam-detector";
import { PromptFilter } from "./prompt-filter";

const rateLimiter = new RateLimiter();
const spamDetector = new SpamDetector();
const promptFilter = new PromptFilter();

export function securityMiddleware(req: Request, res: Response, next: NextFunction) {

  const businessId = req.body.businessId || req.ip;

  // 1. RATE LIMIT
  const allowed = rateLimiter.limit(businessId, 30, 60_000);

  if (!allowed) {
    return res.status(429).json({
      success: false,
      message: "Rate limit exceeded"
    });
  }

  // 2. VALIDATE MESSAGE
  const message = req.body.message;

  if (message) {

    // spam check
    if (spamDetector.isSpam(message)) {
      return res.status(400).json({
        success: false,
        message: "Spam detected"
      });
    }

    // injection detection
    if (promptFilter.isInjectionAttempt(message)) {
      return res.status(400).json({
        success: false,
        message: "Prompt injection detected"
      });
    }

    // sanitize
    req.body.message = promptFilter.clean(message);
  }

  next();
}
