import { db } from "../config/database";

export class VectorMemoryService {
  // =========================
  // STORE MEMORY (embedding ready)
  // =========================
  async store(businessId: string, text: string, embedding: number[]) {
    await db.query(
      `
      INSERT INTO ai_memory(
        business_id,
        content,
        embedding
      )
      VALUES ($1, $2, $3)
      `,
      [businessId, text, embedding]
    );
  }

  // =========================
  // SEMANTIC SEARCH
  // =========================
  async search(businessId: string, embedding: number[]) {
    const result = await db.query(
      `
      SELECT content
      FROM ai_memory
      WHERE business_id = $1
      ORDER BY embedding <-> $2
      LIMIT 5
      `,
      [businessId, embedding]
    );

    return result.rows.map((r) => r.content);
  }
}
