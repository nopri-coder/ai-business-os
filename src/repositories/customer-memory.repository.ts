import { db } from "../config/database";

export class CustomerMemoryRepository {

  async create(data: {
    businessId: string;
    customerId: string;
    memory: string;
  }) {

    const result = await db.query(
      `
      INSERT INTO customer_memories
      (
        business_id,
        customer_id,
        memory
      )
      VALUES
      (
        $1,
        $2,
        $3
      )
      RETURNING *
      `,
      [
        data.businessId,
        data.customerId,
        data.memory
      ]
    );

    return result.rows[0];
  }

  async getByCustomer(
    businessId: string,
    customerId: string
  ) {

    const result = await db.query(
      `
      SELECT *
      FROM customer_memories
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      `,
      [
        businessId,
        customerId
      ]
    );

    return result.rows;
  }

  // 🔥 NEW: untuk AI context compression nanti
  async getLatest(
    businessId: string,
    customerId: string,
    limit = 20
  ) {
    const result = await db.query(
      `
      SELECT *
      FROM customer_memories
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT $3
      `,
      [businessId, customerId, limit]
    );

    return result.rows;
  }
}