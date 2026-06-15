import { db } from "../config/database";

export class SubscriptionService {
  /**
   * =====================================
   * UPSERT SUBSCRIPTION (SAFE)
   * =====================================
   */
  async setPlan(
    businessId: string,
    plan: string,
    status: string
  ) {
    try {
      await db.query(
        `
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
        `,
        [businessId, plan, status]
      );
    } catch (err) {
      console.error("Subscription update failed:", err);
      throw err;
    }
  }

  /**
   * =====================================
   * GET PLAN
   * =====================================
   */
  async getPlan(businessId: string) {
    const result = await db.query(
      `
      SELECT *
      FROM ai_subscriptions
      WHERE business_id = $1
      `,
      [businessId]
    );

    return result.rows[0] || null;
  }
}
