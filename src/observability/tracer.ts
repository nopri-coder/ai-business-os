import crypto from "crypto";

/**
 * =====================================
 * DISTRIBUTED TRACING CORE
 * =====================================
 */
export class Tracer {
  static createTraceId() {
    return crypto.randomUUID();
  }

  static attach(req: any, traceId: string) {
    req.traceId = traceId;
  }
}
