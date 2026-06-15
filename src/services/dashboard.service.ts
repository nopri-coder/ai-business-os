import { db } from "../config/database";

export class DashboardService {

  // =========================
  // TOTAL USAGE PER BUSINESS
  // =========================
  async getSummary(businessId: string) {

    const result = await db.query(
      `
      SELECT
        COUNT(*) as total_requests,
        COALESCE(SUM(cost_usd),0) as total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      `,
      [businessId]
    );

    return result.rows[0];
  }

  // =========================
  // DAILY USAGE TREND
  // =========================
  async getDailyUsage(businessId: string) {

    const result = await db.query(
      `
      SELECT
        DATE(created_at) as date,
        COUNT(*) as requests,
        SUM(cost_usd) as cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY DATE(created_at)
      ORDER BY date DESC
      LIMIT 30
      `,
      [businessId]
    );

    return result.rows;
  }

  // =========================
  // TOP PROVIDER USAGE
  // =========================
  async getProviderStats(businessId: string) {

    const result = await db.query(
      `
      SELECT
        provider,
        COUNT(*) as total_requests,
        SUM(cost_usd) as total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY provider
      ORDER BY total_cost DESC
      `,
      [businessId]
    );

    return result.rows;
  }
}
