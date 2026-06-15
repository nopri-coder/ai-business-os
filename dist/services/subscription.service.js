"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionService = void 0;
const database_1 = require("../config/database");
class SubscriptionService {
    /**
     * =====================================
     * UPSERT SUBSCRIPTION (SAFE)
     * =====================================
     */
    async setPlan(businessId, plan, status) {
        try {
            await database_1.db.query(`
        INSERT INTO ai_subscriptions (
          business_id,
          plan,
          status,
          created_at
        )
        VALUES ($1, $2, $3, NOW())
        ON CONFLICT (business_id)
        DO UPDATE SET
          plan = EXCLUDED.plan,
          status = EXCLUDED.status
        `, [businessId, plan, status]);
        }
        catch (err) {
            console.error("Subscription update failed:", err);
            throw err;
        }
    }
    /**
     * =====================================
     * GET PLAN
     * =====================================
     */
    async getPlan(businessId) {
        const result = await database_1.db.query(`
      SELECT *
      FROM ai_subscriptions
      WHERE business_id = $1
      `, [businessId]);
        return result.rows[0] || null;
    }
}
exports.SubscriptionService = SubscriptionService;
