const rateMap = new Map<string, number[]>();

/**
 * =====================================================
 * WHATSAPP RATE LIMITER (MULTI-TENANT SAFE)
 * =====================================================
 */
export class WhatsAppRateLimiter {
  private maxMessages = 5;
  private windowMs = 1000;

  /**
   * Check if tenant can send message
   */
  canSend(businessId: string): boolean {
    const now = Date.now();
    const key = `wa:${businessId}`;

    const timestamps = rateMap.get(key) || [];

    // filter expired timestamps
    const valid = timestamps.filter(
      (t) => now - t < this.windowMs
    );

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
  reset(businessId: string) {
    rateMap.delete(`wa:${businessId}`);
  }
}