"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotaGuard = void 0;
const database_1 = require("../../config/database");
class QuotaGuard {
    async checkLimit(businessId) {
        const result = await database_1.db.query(`
      SELECT
        daily_limit,
        used_today
      FROM usage_quotas
      WHERE business_id = $1
      `, [businessId]);
        const quota = result.rows[0];
        if (!quota) {
            throw new Error("QUOTA_NOT_FOUND");
        }
        if (quota.used_today >= quota.daily_limit) {
            throw new Error("QUOTA_EXCEEDED");
        }
        return true;
    }
    async incrementUsage(businessId) {
        await database_1.db.query(`
      UPDATE usage_quotas
      SET used_today = used_today + 1
      WHERE business_id = $1
      `, [businessId]);
    }
}
exports.QuotaGuard = QuotaGuard;
