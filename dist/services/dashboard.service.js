"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const database_1 = require("../config/database");
class DashboardService {
    // =========================
    // TOTAL USAGE PER BUSINESS
    // =========================
    async getSummary(businessId) {
        const result = await database_1.db.query(`
      SELECT
        COUNT(*) as total_requests,
        COALESCE(SUM(cost_usd),0) as total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      `, [businessId]);
        return result.rows[0];
    }
    // =========================
    // DAILY USAGE TREND
    // =========================
    async getDailyUsage(businessId) {
        const result = await database_1.db.query(`
      SELECT
        DATE(created_at) as date,
        COUNT(*) as requests,
        SUM(cost_usd) as cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
      `, [businessId]);
        return result.rows;
    }
    // =========================
    // TOP PROVIDER USAGE
    // =========================
    async getProviderStats(businessId) {
        const result = await database_1.db.query(`
      SELECT
        provider,
        COUNT(*) as total_requests,
        SUM(cost_usd) as total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY provider
      ORDER BY total_cost DESC
      `, [businessId]);
        return result.rows;
    }
}
exports.DashboardService = DashboardService;
