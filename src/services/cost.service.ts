import { db } from "../config/database";

export class CostService {

  // =========================
  // PRICE PER TOKEN (USD)
  // =========================
  private pricing: Record<string, number> = {
    gemini: 0.0005,
    openai: 0.002,
    grok: 0.001
  };

  // =========================
  // CALCULATE COST
  // =========================
  calculateCost(provider: string, tokens: number = 1): number {
    const basePrice = this.pricing[provider] ?? 0.001;
    return basePrice * tokens;
  }

  // =========================
  // LOG COST TO DATABASE
  // =========================
  async logCost(data: {
    businessId: string;
    provider: string;
    keyId: string;
    tokens?: number;
  }): Promise<number> {

    const tokensUsed = data.tokens ?? 1;

    const cost = this.calculateCost(
      data.provider,
      tokensUsed
    );

    await db.query(
      `
      INSERT INTO ai_cost_logs
        (business_id, provider, key_id, total_tokens, cost_usd)
      VALUES
        ($1, $2, $3, $4, $5)
      `,
      [
        data.businessId,
        data.provider,
        data.keyId,
        tokensUsed,
        cost
      ]
    );

    return cost;
  }
}
