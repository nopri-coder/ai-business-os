import { db } from "../config/database";

export class UsageTracker {
  async track(data: {
    tenantId: string;
    tokens: number;
    model: string;
  }) {
    await db.query(
      `
      INSERT INTO usage_logs(
        tenant_id,
        tokens,
        model,
        created_at
      )
      VALUES ($1,$2,$3,NOW())
      `,
      [data.tenantId, data.tokens, data.model]
    );
  }
}
