"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerMemoryRepository = void 0;
const database_1 = require("../config/database");
class CustomerMemoryRepository {
    async create(data) {
        const result = await database_1.db.query(`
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
      `, [
            data.businessId,
            data.customerId,
            data.memory
        ]);
        return result.rows[0];
    }
    async getByCustomer(businessId, customerId) {
        const result = await database_1.db.query(`
      SELECT *
      FROM customer_memories
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      `, [
            businessId,
            customerId
        ]);
        return result.rows;
    }
    // 🔥 NEW: untuk AI context compression nanti
    async getLatest(businessId, customerId, limit = 20) {
        const result = await database_1.db.query(`
      SELECT *
      FROM customer_memories
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT $3
      `, [businessId, customerId, limit]);
        return result.rows;
    }
}
exports.CustomerMemoryRepository = CustomerMemoryRepository;
