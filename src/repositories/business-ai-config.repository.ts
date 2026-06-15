import { db } from "../config/database";

export class BusinessAIConfigRepository {
  async findByBusinessId(
    businessId: string
  ) {
    const result = await db.query(
      `
      SELECT *
      FROM business_ai_config
      WHERE business_id = $1
      LIMIT 1
      `,
      [businessId]
    );

    return result.rows[0] || null;
  }

  async create(data: {
    id: string;
    businessId: string;
    provider: string;
    model: string;
    temperature: number;
    maxTokens: number;
  }) {
    const result = await db.query(
      `
      INSERT INTO business_ai_config (
        id,
        business_id,
        provider,
        model,
        temperature,
        max_tokens
      )
      VALUES (
        $1,
        $2,
        $3,
        $4,
        $5,
        $6
      )
      RETURNING *
      `,
      [
        data.id,
        data.businessId,
        data.provider,
        data.model,
        data.temperature,
        data.maxTokens,
      ]
    );

    return result.rows[0];
  }

  async update(data: {
    businessId: string;
    provider: string;
    model: string;
    temperature: number;
    maxTokens: number;
  }) {
    const result = await db.query(
      `
      UPDATE business_ai_config
      SET
        provider = $2,
        model = $3,
        temperature = $4,
        max_tokens = $5
      WHERE business_id = $1
      RETURNING *
      `,
      [
        data.businessId,
        data.provider,
        data.model,
        data.temperature,
        data.maxTokens,
      ]
    );

    return result.rows[0] || null;
  }

  async upsert(data: {
    id: string;
    businessId: string;
    provider: string;
    model: string;
    temperature: number;
    maxTokens: number;
  }) {
    const existing =
      await this.findByBusinessId(
        data.businessId
      );

    if (existing) {
      return this.update({
        businessId: data.businessId,
        provider: data.provider,
        model: data.model,
        temperature: data.temperature,
        maxTokens: data.maxTokens,
      });
    }

    return this.create(data);
  }

  async delete(
    businessId: string
  ) {
    await db.query(
      `
      DELETE FROM business_ai_config
      WHERE business_id = $1
      `,
      [businessId]
    );

    return true;
  }

  async getAll() {
    const result = await db.query(
      `
      SELECT *
      FROM business_ai_config
      ORDER BY created_at DESC
      `
    );

    return result.rows;
  }
}
