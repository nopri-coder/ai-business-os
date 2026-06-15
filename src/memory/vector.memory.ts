import { db } from "../config/database";

export class VectorMemoryLayer {
  async store(data: any) {
    try {
      await db.query(
        `
        INSERT INTO ai_memory
        (
          business_id,
          input,
          output,
          trace_id,
          created_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          NOW()
        )
        `,
        [
          data.businessId,
          data.input,
          data.output,
          data.traceId ||
            "no-trace",
        ]
      );
    } catch (err) {
      console.error(
        "Memory store failed",
        err
      );
    }
  }

  async search({
    businessId,
    query,
    limit = 5,
  }: {
    businessId: string;
    query: string;
    limit?: number;
  }) {
    const result =
      await db.query(
        `
        SELECT *
        FROM ai_memory
        WHERE business_id=$1
        ORDER BY created_at DESC
        LIMIT $2
        `,
        [businessId, limit]
      );

    return result.rows;
  }
}
