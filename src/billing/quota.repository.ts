import { db } from "../config/database";

export class QuotaRepository {

  async getUsage(businessId: string, date: string) {
    const result = await db.query(
      `
      SELECT *
      FROM usage_quota
      WHERE business_id = $1
      AND date = $2
      `,
      [businessId, date]
    );

    return (
  result.rows[0] ||
  {
    requests:0,
    tokens:0,
  }
);
  }

  async incrementRequests(businessId: string, date: string) {
    await db.query(
      `
      INSERT INTO usage_quota (business_id, date, requests)
      VALUES ($1, $2, 1)
      ON CONFLICT (business_id, date)
      DO UPDATE SET requests = usage_quota.requests + 1
      `,
      [businessId, date]
    );
  }

  async incrementTokens(businessId: string, date: string, tokens: number) {
    await db.query(
      `
      INSERT INTO usage_quota (business_id, date, tokens)
      VALUES ($1, $2, $3)
      ON CONFLICT (business_id, date)
      DO UPDATE SET tokens = usage_quota.tokens + $3
      `,
      [businessId, date, tokens]
    );
  }
}
