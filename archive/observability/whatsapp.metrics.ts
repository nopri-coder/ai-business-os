import { recordMetric } from "./metrics";

/**
 * =====================================================
 * WHATSAPP METRICS COLLECTOR (SAAS SCALE)
 * =====================================================
 */
export class WhatsAppMetrics {

  trackSent(businessId: string) {
    recordMetric("wa_sent_total", 1, { businessId });
  }

  trackFailed(businessId: string) {
    recordMetric("wa_failed_total", 1, { businessId });
  }

  trackReceived(businessId: string) {
    recordMetric("wa_received_total", 1, { businessId });
  }

  trackRetry(businessId: string) {
    recordMetric("wa_retry_total", 1, { businessId });
  }

  trackRateLimited(businessId: string) {
    recordMetric("wa_rate_limited", 1, { businessId });
  }

  trackLatency(businessId: string, ms: number) {
    recordMetric("wa_latency_ms", ms, { businessId });
  }
}
