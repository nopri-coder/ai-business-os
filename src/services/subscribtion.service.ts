import { db } from "../config/database";

export type SubscriptionPlan = "free" | "pro" | "enterprise";

export interface Subscription {
  businessId: string;
  plan: SubscriptionPlan;
  status: "active" | "inactive" | "suspended";
  startedAt: number;
  expiresAt?: number;
}

export class SubscriptionService {
  /**
   * UPSERT subscription (idempotent safe)
   */
  async setPlan(
    businessId: string,
    plan: SubscriptionPlan,
    status: Subscription["status"]
  ): Promise<void> {
    await db.query(
      `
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
      `,
      [businessId, plan, status]
    );
  }

  /**
   * GET subscription
   */
  async getPlan(businessId: string): Promise<Subscription | null> {
    const res = await db.query(
      `
      SELECT business_id, plan, status, created_at, expires_at
      FROM ai_subscriptions
      WHERE business_id = $1
      LIMIT 1
      `,
      [businessId]
    );

    return res.rows[0] || null;
  }

  /**
   * CHECK ACTIVE
   */
  async isActive(businessId: string): Promise<boolean> {
    const sub = await this.getPlan(businessId);
    if (!sub) return false;

    if (sub.status !== "active") return false;

    if (sub.expiresAt && Date.now() > sub.expiresAt) {
      return false;
    }

    return true;
  }

  /**
   * SUSPEND tenant (billing enforcement)
   */
  async suspend(businessId: string) {
    await db.query(
      `
      UPDATE ai_subscriptions
      SET status='suspended'
      WHERE business_id=$1
      `,
      [businessId]
    );
  }
}
