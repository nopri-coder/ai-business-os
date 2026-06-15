import { db } from "../../config/database";

export class MemoryService {

  async getContext(businessId: string, customerId?: string) {
    const result = await db.query(
      `
      SELECT * FROM ai_memory
      WHERE business_id=$1
      AND customer_id=$2
      ORDER BY created_at DESC
      LIMIT 5
      `,
      [businessId, customerId]
    );

    return result.rows;
  }

  async save(businessId: string, customerId: string, content: string) {
    await db.query(
      `
      INSERT INTO ai_memory(
        business_id,
        customer_id,
        data
      )
      VALUES ($1,$2,$3)
      `,
      [businessId, customerId, content]
    );
  }
}
