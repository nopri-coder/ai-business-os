import { db } from "../config/database";

export class RAGService {

  async saveContext(businessId: string, text: string) {

    await db.query(
      `INSERT INTO ai_memory (business_id, content)
       VALUES ($1, $2)`,
      [businessId, text]
    );
  }

  async searchContext(businessId: string, query: string) {

    const result = await db.query(
      `SELECT content FROM ai_memory
       WHERE business_id=$1
       ORDER BY created_at DESC
       LIMIT 5`,
      [businessId]
    );

    return result.rows;
  }
}
