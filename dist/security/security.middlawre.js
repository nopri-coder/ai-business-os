"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityMiddleware = securityMiddleware;
const rate_limiter_1 = require("./rate-limiter");
const spam_detector_1 = require("./spam-detector");
const prompt_filter_1 = require("./prompt-filter");
const rateLimiter = new rate_limiter_1.RateLimiter();
const spamDetector = new spam_detector_1.SpamDetector();
const promptFilter = new prompt_filter_1.PromptFilter();
function securityMiddleware(req, res, next) {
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
