"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FraudEngine = void 0;
const database_1 = require("../../config/database");
class FraudEngine {
    async detect(businessId, message) {
        // ==========================
        // 1. SPIKE DETECTION
        // ==========================
        const result = await database_1.db.query(`
      SELECT COUNT(*) as count
      FROM ai_jobs
      WHERE business_id = $1
      AND created_at > NOW() - INTERVAL '1 minute'
      `, [businessId]);
        const count = Number(result.rows[0].count);
        if (count > 20) {
            return {
                blocked: true,
                reason: "TRAFFIC_SPIKE_DETECTED"
            };
        }
        // ==========================
        // 2. BOT PATTERN DETECTION
        // ==========================
        const botPatterns = [
            /^test/i,
            /spam/i,
            /auto/i
        ];
        for (const p of botPatterns) {
            if (p.test(message)) {
                return {
                    blocked: true,
                    reason: "BOT_PATTERN_DETECTED"
                };
            }
        }
        return {
            blocked: false
        };
    }
}
exports.FraudEngine = FraudEngine;
