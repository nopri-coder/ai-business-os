import { db } from "../config/database";

export class AIJobRepository {

async getRecent(
  businessId: string,
  limit = 20
) {
  const result = await db.query(
    `
    SELECT *
    FROM ai_jobs
    WHERE business_id = $1
    ORDER BY created_at DESC
    LIMIT $2
    `,
    [
      businessId,
      limit,
    ]
  );

  return result.rows;
}

  async create(data: {
    id: string;
    businessId: string;
    provider: string;
    prompt: string;
  }) {
    const result = await db.query(
      `
      INSERT INTO ai_jobs
        (id, business_id, provider, prompt, status, created_at)
      VALUES
        ($1, $2, $3, $4, 'queued', NOW())
      RETURNING *
      `,
      [
        data.id,
        data.businessId,
        data.provider,
        data.prompt
      ]
    );

    return result.rows[0];
  }

  async updateStatus(data: {
    id: string;
    status: string;
    response?: string;
    cost?: number;
  }) {
    const result = await db.query(
      `
      UPDATE ai_jobs
      SET
        status = $2,
        response = COALESCE($3, response),
        cost = COALESCE($4, cost),
        completed_at = CASE
          WHEN $2 = 'completed' THEN NOW()
          ELSE completed_at
        END
      WHERE id = $1
      RETURNING *
      `,
      [
        data.id,
        data.status,
        data.response ?? null,
        data.cost ?? null
      ]
    );

    return result.rows[0];
  }

  async findById(id: string) {
    const result = await db.query(
      `
      SELECT *
      FROM ai_jobs
      WHERE id = $1
      `,
      [id]
    );

    return result.rows[0];
  }

  async findByBusiness(businessId: string) {
    const result = await db.query(
      `
      SELECT *
      FROM ai_jobs
      WHERE business_id = $1
      ORDER BY created_at DESC
      LIMIT 50
      `,
      [businessId]
    );

    return result.rows;
  }
}
