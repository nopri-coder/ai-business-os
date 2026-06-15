import { db } from "../config/database";

export class AIProviderKeyRepository {
  async findAvailable(provider: string) {
    const result = await db.query(
      `
      SELECT *
      FROM ai_provider_keys
      WHERE provider = $1
      AND status = 'active'
      ORDER BY priority ASC
      `,
      [provider]
    );

    return result.rows;
  }

  async incrementUsage(id: string) {
    await db.query(
      `
      UPDATE ai_provider_keys
      SET current_usage =
          current_usage + 1
      WHERE id = $1
      `,
      [id]
    );
  }

  async disableKey(id: string) {
    await db.query(
      `
      UPDATE ai_provider_keys
      SET status = 'disabled'
      WHERE id = $1
      `,
      [id]
    );
  }
}
