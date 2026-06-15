import { db } from "../../config/database";
import { EmbeddingService } from "./embedding.service";

export class VectorMemoryService {
  private embedder = new EmbeddingService();

  /**
   * STORE MEMORY
   */
  async save(
    businessId: string,
    content: string,
    metadata: any = {}
  ) {
    const embedding = await this.embedder.embed(content);

    await db.query(
      `
      INSERT INTO ai_memory (
        business_id,
        content,
        embedding,
        metadata
      )
      VALUES ($1, $2, $3, $4)
      `,
      [
        businessId,
        content,
        JSON.stringify(embedding),
        metadata,
      ]
    );
  }

  /**
   * SEMANTIC SEARCH MEMORY
   */
  async search(businessId: string, query: string) {
    const embedding = await this.embedder.embed(query);

    const result = await db.query(
      `
      SELECT content, metadata
      FROM ai_memory
      WHERE business_id = $1
      ORDER BY embedding <-> $2::vector
      LIMIT 5
      `,
      [businessId, JSON.stringify(embedding)]
    );

    return result.rows;
  }
}
