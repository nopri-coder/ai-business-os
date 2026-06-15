"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionService = void 0;
const database_1 = require("../config/database");
class SubscriptionService {
    /**
     * UPSERT subscription (idempotent safe)
     */
    async setPlan(businessId, plan, status) {
        await database_1.db.query(`
      INSERT INTO ai_subscriptions (
        business_id,
        plan,
        status,
        created_at
      )
      VALUES ($1,$2,$3,NOW())
      ON CONFLICT (business_id)
      DO UPDATE SET
        plan = EXCLUDED.plan,
        status = EXCLUDED.status
      `, [businessId, plan, status]);
    }
    /**
     * GET subscription
     */
    async getPlan(businessId) {
        const res = await database_1.db.query(`
      SELECT business_id, plan, status, created_at, expires_at
      FROM ai_subscriptions
      WHERE business_id = $1
      LIMIT 1
      `, [businessId]);
        return res.rows[0] || null;
    }
    /**
     * CHECK ACTIVE
     */
    async isActive(businessId) {
        const sub = await this.getPlan(businessId);
        if (!sub)
            return false;
        if (sub.status !== "active")
            return false;
        if (sub.expiresAt && Date.now() > sub.expiresAt) {
            return false;
        }
        return true;
    }
    /**
     * SUSPEND tenant (billing enforcement)
     */
    async suspend(businessId) {
        await database_1.db.query(`
      UPDATE ai_subscriptions
      SET status='suspended'
      WHERE business_id=$1
      `, [businessId]);
    }
}
exports.SubscriptionService = SubscriptionService;
