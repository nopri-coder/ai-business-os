import { Request, Response } from "express";
import { db } from "../config/database";

export class AnalyticsController {

  // =========================
  // 1. OVERVIEW DASHBOARD
  // =========================
  async summary(req: Request, res: Response) {

    const { businessId } = req.params;

    const result = await db.query(
      `
      SELECT
        provider,
        COUNT(*) AS total_requests,
        COALESCE(SUM(cost_usd), 0) AS total_cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY provider
      ORDER BY total_cost DESC
      `,
      [businessId]
    );

    return res.json({
      success: true,
      type: "summary",
      data: result.rows
    });
  }

  // =========================
  // 2. MONTHLY TREND
  // =========================
  async monthly(req: Request, res: Response) {

    const { businessId } = req.params;

    const result = await db.query(
      `
      SELECT
        DATE_TRUNC('month', created_at) AS month,
        COUNT(*) AS requests,
        COALESCE(SUM(cost_usd), 0) AS cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY month
      ORDER BY month ASC
      `,
      [businessId]
    );

    return res.json({
      success: true,
      type: "monthly",
      data: result.rows
    });
  }

  // =========================
  // 3. TOP USAGE (USER / KEY)
  // =========================
  async topUsage(req: Request, res: Response) {

    const { businessId } = req.params;

    const result = await db.query(
      `
      SELECT
        key_id,
        COUNT(*) AS requests,
        COALESCE(SUM(cost_usd), 0) AS cost
      FROM ai_cost_logs
      WHERE business_id = $1
      GROUP BY key_id
      ORDER BY requests DESC
      LIMIT 10
      `,
      [businessId]
    );

    return res.json({
      success: true,
      type: "top_usage",
      data: result.rows
    });
  }
}
