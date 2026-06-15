"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingService = void 0;
const database_1 = require("../config/database");
class BillingService {
    async addUsage(businessId, cost) {
        const month = new Date()
            .toISOString()
            .slice(0, 7);
        await database_1.db.query(`
  INSERT INTO ai_billing
  (
    business_id,
    month,
    total_cost,
    total_requests
  )
  VALUES
  (
    $1,
    $2,
    $3,
    1
  )
  ON CONFLICT
  (
    business_id,
    month
  )
  DO UPDATE SET
    total_cost =
      ai_billing.total_cost
      + EXCLUDED.total_cost,
    total_requests =
      ai_billing.total_requests
      + 1
  `, [
            businessId,
            month,
            cost
        ]);
    }
    async getSummary(businessId) {
        const result = await database_1.db.query("SELECT month, total_requests, total_cost FROM ai_billing WHERE business_id = $1 ORDER BY month DESC", [businessId]);
        return result.rows;
    }
    async getCurrentBalance(businessId) {
        const result = await database_1.db.query("SELECT COALESCE( SUM(total_cost), 0 ) as balance FROM ai_billing WHERE business_id = $1", [businessId]);
        return result.rows[0];
    }
}
exports.BillingService = BillingService;
