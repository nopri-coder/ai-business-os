import { QuotaService } from "../billing/quota.service";

export class QuotaEngine {
  private quotaService = new QuotaService();

  async check(params: {
    businessId: string;
  }) {
    try {
      await this.quotaService.checkLimit(params.businessId);

      return {
        allowed: true,
      };
    } catch (err: any) {
      return {
        allowed: false,
        reason: err?.message || "QUOTA_EXCEEDED",
      };
    }
  }

  async consume(params: {
    businessId: string;
    tokens?: number;
  }) {
    await this.quotaService.consumeRequest(params.businessId);

    if (params.tokens) {
      await this.quotaService.consumeTokens(
        params.businessId,
        params.tokens
      );
    }
  }
}
