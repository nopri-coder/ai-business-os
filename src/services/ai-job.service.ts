import { db } from "../config/database";

export class AIJobService {
  async create(data: {
    businessId: string;
    provider: string;
    prompt: string;
  }) {
    const result =
      await db.query(
        `
        INSERT INTO ai_jobs
        (
          business_id,
          provider,
          prompt,
          status
        )
        VALUES
        (
          $1,
          $2,
          $3,
          'queued'
        )
        RETURNING *
        `,
        [
          data.businessId,
          data.provider,
          data.prompt,
        ]
      );

    return result.rows[0];
  }

  async processing(
    id: string
  ) {
    await db.query(
      `
      UPDATE ai_jobs
      SET status='processing'
      WHERE id=$1
      `,
      [id]
    );
  }

  async completed(
    id: string,
    response: string,
    cost = 0
  ) {
    await db.query(
      `
      UPDATE ai_jobs
      SET
        status='completed',
        response=$2,
        cost=$3,
        completed_at=NOW()
      WHERE id=$1
      `,
      [
        id,
        response,
        cost,
      ]
    );
  }

  async failed(
    id: string,
    reason: string
  ) {
    await db.query(
      `
      UPDATE ai_jobs
      SET
        status='failed',
        response=$2,
        completed_at=NOW()
      WHERE id=$1
      `,
      [id, reason]
    );
  }

  async get(
    id: string
  ) {
    const result =
      await db.query(
        `
        SELECT *
        FROM ai_jobs
        WHERE id=$1
        `,
        [id]
      );

    return (
      result.rows[0] || null
    );
  }
}
