import { db } from "../config/database";

export class BillingEngine {
  async charge(businessId: string, tokens: number) {
    await db.query(
      `INSERT INTO billing_usage(business_id, tokens, created_at)
       VALUES ($1,$2,NOW())`,
      [businessId, tokens]
    );
  }

  async getUsage(businessId: string) {
    const res = await db.query(
      `SELECT SUM(tokens) as total
       FROM billing_usage
       WHERE business_id=$1`,
      [businessId]
    );

    return res.rows[0]?.total || 0;
  }
}
