"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CostService = void 0;
const database_1 = require("../config/database");
class CostService {
    // =========================
    // PRICE PER TOKEN (USD)
    // =========================
    pricing = {
        gemini: 0.0005,
        openai: 0.002,
        grok: 0.001
    };
    // =========================
    // CALCULATE COST
    // =========================
    calculateCost(provider, tokens = 1) {
        const basePrice = this.pricing[provider] ?? 0.001;
        return basePrice * tokens;
    }
    // =========================
    // LOG COST TO DATABASE
    // =========================
    async logCost(data) {
        const tokensUsed = data.tokens ?? 1;
        const cost = this.calculateCost(data.provider, tokensUsed);
        await database_1.db.query(`
      INSERT INTO ai_cost_logs
        (business_id, provider, key_id, total_tokens, cost_usd)
      VALUES
        ($1, $2, $3, $4, $5)
      `, [
            data.businessId,
            data.provider,
            data.keyId,
            tokensUsed,
            cost
        ]);
        return cost;
    }
}
exports.CostService = CostService;
