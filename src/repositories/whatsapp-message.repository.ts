import { randomUUID } from "crypto";
import { db } from "../config/database";

export class WhatsAppMessageRepository {

  async create(data: {
    businessId: string;
    customerPhone: string;
    message: string;
  }) {

    const id = randomUUID();

    await db.query(
      `
      INSERT INTO whatsapp_messages
      (
        id,
        business_id,
        customer_phone,
        message,
        status
      )
      VALUES
      ($1,$2,$3,$4,'received')
      `,
      [
        id,
        data.businessId,
        data.customerPhone,
        data.message
      ]
    );

    return { id };
  }

  async updateStatus(
    id: string,
    status: string
  ) {

    await db.query(
      `
      UPDATE whatsapp_messages
      SET status = $1,
          processed_at = NOW()
      WHERE id = $2
      `,
      [status, id]
    );
  }

  async getPendingMessages() {

    const result = await db.query(
      `
      SELECT *
      FROM whatsapp_messages
      WHERE status='received'
      ORDER BY created_at ASC
      `
    );

    return result.rows;
  }
}
