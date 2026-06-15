import { db } from "../config/database";

export class ConversationRepository {

  async create(data: {
    businessId: string;
    customerId: string;
    role: string;
    message: string;
  }) {

    await db.query(
      `
      INSERT INTO conversations
      (
        business_id,
        customer_id,
        role,
        message
      )
      VALUES
      (
        $1,
        $2,
        $3,
        $4
      )
      `,
      [
        data.businessId,
        data.customerId,
        data.role,
        data.message
      ]
    );

  }

  // 🔥 NEW: penting untuk AI context builder (multi-tenant safe)
  async getLastMessages(
    businessId: string,
    customerId: string,
    limit = 10
  ) {

    const result = await db.query(
      `
      SELECT *
      FROM conversations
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