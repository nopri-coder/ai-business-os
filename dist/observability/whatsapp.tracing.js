"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppTracing = void 0;
const crypto_1 = require("crypto");
/**
 * =====================================================
 * WHATSAPP DISTRIBUTED TRACING SYSTEM
 * =====================================================
 */
class WhatsAppTracing {
    /**
     * create trace id for full pipeline correlation
     */
    createTraceId() {
        return (0, crypto_1.randomUUID)();
    }
    /**
     * enrich trace context
     */
    buildContext(input) {
        return {
            traceId: input.traceId,
            businessId: input.businessId,
            messageId: input.messageId,
            step: input.step,
            timestamp: Date.now(),
        };
    }
}
exports.WhatsAppTracing = WhatsAppTracing;
