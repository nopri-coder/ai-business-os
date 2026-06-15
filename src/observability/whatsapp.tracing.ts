import { randomUUID } from "crypto";

/**
 * =====================================================
 * WHATSAPP DISTRIBUTED TRACING SYSTEM
 * =====================================================
 */
export class WhatsAppTracing {

  /**
   * create trace id for full pipeline correlation
   */
  createTraceId() {
    return randomUUID();
  }

  /**
   * enrich trace context
   */
  buildContext(input: {
    traceId: string;
    businessId: string;
    messageId?: string;
    step: string;
  }) {

    return {
      traceId: input.traceId,
      businessId: input.businessId,
      messageId: input.messageId,
      step: input.step,
      timestamp: Date.now(),
    };
  }
}
