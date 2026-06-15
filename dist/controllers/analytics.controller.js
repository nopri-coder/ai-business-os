"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsController = void 0;
const database_1 = require("../config/database");
class AnalyticsController {
    // =========================
    // 1. OVERVIEW DASHBOARD
    // =========================
    async summary(req, res) {
        const { businessId } = req.params;
        const result = await database_1.db.query(`
      SELECT
        provider,
        COUNT(*) AS total_requests,
        COALESCE(SUM(cost_usd), 0) AS total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY provider
      ORDER BY total_cost DESC
      `, [businessId]);
        return res.json({
            success: true,
            type: "summary",
            data: result.rows
        });
    }
    // =========================
    // 2. MONTHLY TREND
    // =========================
    async monthly(req, res) {
        const { businessId } = req.params;
        const result = await database_1.db.query(`
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        COUNT(*) AS requests,
        COALESCE(SUM(cost_usd), 0) AS cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY month
      ORDER BY month ASC
      `, [businessId]);
        return res.json({
            success: true,
            type: "monthly",
            data: result.rows
        });
    }
    // =========================
    // 3. TOP USAGE (USER / KEY)
    // =========================
    async topUsage(req, res) {
        const { businessId } = req.params;
        const result = await database_1.db.query(`
      SELECT
        key_id,
        COUNT(*) AS requests,
        COALESCE(SUM(cost_usd), 0) AS cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY key_id
      ORDER BY requests DESC
      LIMIT 10
      `, [businessId]);
        return res.json({
            success: true,
            type: "top_usage",
            data: result.rows
        });
    }
}
exports.AnalyticsController = AnalyticsController;
