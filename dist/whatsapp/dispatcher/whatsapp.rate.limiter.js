"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppRateLimiter = void 0;
const rateMap = new Map();
/**
 * =====================================================
 * WHATSAPP RATE LIMITER (MULTI-TENANT SAFE)
 * =====================================================
 */
class WhatsAppRateLimiter {
    maxMessages = 5;
    windowMs = 1000;
    /**
     * Check if tenant can send message
     */
    canSend(businessId) {
        const now = Date.now();
        const key = `wa:${businessId}`;
        const timestamps = rateMap.get(key) || [];
        // filter expired timestamps
        const valid = timestamps.filter((t) => now - t < this.windowMs);
        if (valid.length >= this.maxMessages) {
            return false;
        }
        valid.push(now);
        rateMap.set(key, valid);
        return true;
    }
    /**
     * Reset tenant limit (admin / emergency control)
     */
    reset(businessId) {
        rateMap.delete(`wa:${businessId}`);
    }
}
exports.WhatsAppRateLimiter = WhatsAppRateLimiter;
