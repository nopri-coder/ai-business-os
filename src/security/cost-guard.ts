import { db } from "../config/database";

export class CostGuard {

  async checkLimit(businessId: string) {
    const result = await db.query(
      `SELECT COALESCE(SUM(cost_usd),0) as total
       FROM ai_cost_logs
       WHERE business_id = $1
       AND created_at > NOW() - INTERVAL '30 days'`,
      [businessId]
    );

    const total = Number(result.rows[0].total);

    const limit = 10; // contoh $10/month (nanti dari subscription)

    if (total >= limit) {
      throw new Error("Monthly AI limit exceeded");
    }

    return true;
  }
}