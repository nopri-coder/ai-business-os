"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppMessageRepository = void 0;
const crypto_1 = require("crypto");
const database_1 = require("../config/database");
class WhatsAppMessageRepository {
    async create(data) {
        const id = (0, crypto_1.randomUUID)();
        await database_1.db.query(`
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
      `, [
            id,
            data.businessId,
            data.customerPhone,
            data.message
        ]);
        return { id };
    }
    async updateStatus(id, status) {
        await database_1.db.query(`
      UPDATE whatsapp_messages
      SET status = $1,
          processed_at = NOW()
      WHERE id = $2
      `, [status, id]);
    }
    async getPendingMessages() {
        const result = await database_1.db.query(`
      SELECT *
      FROM whatsapp_messages
      WHERE status='received'
      ORDER BY created_at ASC
      `);
        return result.rows;
    }
}
exports.WhatsAppMessageRepository = WhatsAppMessageRepository;
