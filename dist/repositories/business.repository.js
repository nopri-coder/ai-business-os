"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessRepository = void 0;
const database_1 = require("../config/database");
class BusinessRepository {
    async create(id, name) {
        const query = `
      INSERT INTO businesses(id, name)
      VALUES($1, $2)
      RETURNING *
    `;
        const result = await database_1.db.query(query, [
            id,
            name
        ]);
        return result.rows[0];
    }
    async findAll() {
        const result = await database_1.db.query(`
      SELECT *
      FROM businesses
      ORDER BY created_at DESC
    `);
        return result.rows;
    }
    async findById(id) {
        const result = await database_1.db.query(`
      SELECT *
      FROM businesses
      WHERE id = $1
      `, [id]);
        return result.rows[0];
    }
    // 🔥 NEW: penting untuk multi-tenant validation
    async exists(id) {
        const result = await database_1.db.query(`
      SELECT 1
      FROM businesses
      WHERE id = $1
      LIMIT 1
      `, [id]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.BusinessRepository = BusinessRepository;
