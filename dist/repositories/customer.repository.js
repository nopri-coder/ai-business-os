"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerRepository = void 0;
const database_1 = require("../config/database");
class CustomerRepository {
    async findByPhone(businessId, phone) {
        const result = await database_1.db.query(`
      SELECT *
      FROM customers
      WHERE business_id = $1
      AND phone = $2
      LIMIT 1
      `, [businessId, phone]);
        return result.rows[0] || null;
    }
    async create(businessId, phone) {
        const result = await database_1.db.query(`
      INSERT INTO customers
      (
        business_id,
        phone,
        name
      )
      VALUES
      (
        $1,
        $2,
        $3
      )
      RETURNING *
      `, [
            businessId,
            phone,
            `Customer ${phone}` // default name → FIX NOT NULL ERROR
        ]);
        return result.rows[0];
    }
}
exports.CustomerRepository = CustomerRepository;
