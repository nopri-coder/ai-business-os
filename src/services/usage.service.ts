import { db } from "../config/database";

export class UsageService {

  async trackRequest(params: {
    businessId: string;
    provider: string;
    keyId: string;
  }) {

    await db.query(
      `INSERT INTO ai_usage_logs
       (business_id, provider, key_id, created_at)
       VALUES ($1, $2, $3, NOW())`,
      [
        params.businessId,
        params.provider,
        params.keyId
      ]
    );
  }
}
