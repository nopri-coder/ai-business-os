"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationRepository = void 0;
const database_1 = require("../config/database");
class ConversationRepository {
    async create(data) {
        await database_1.db.query(`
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
      `, [
            data.businessId,
            data.customerId,
            data.role,
            data.message
        ]);
    }
    // 🔥 NEW: penting untuk AI context builder (multi-tenant safe)
    async getLastMessages(businessId, customerId, limit = 10) {
        const result = await database_1.db.query(`
      SELECT *
      FROM conversations
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT $3
      `, [businessId, customerId, limit]);
        return result.rows;
    }
}
exports.ConversationRepository = ConversationRepository;
