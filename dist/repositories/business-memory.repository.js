"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessMemoryRepository = void 0;
const database_1 = require("../config/database");
class BusinessMemoryRepository {
    async create(data) {
        const result = await database_1.db.query(`
  INSERT INTO business_memories
  (
    business_id,
    category,
    content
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
            data.category,
            data.content
        ]);
        return result.rows[0];
    }
    async getByBusiness(businessId) {
        const result = await database_1.db.query(`
  SELECT *
  FROM business_memories
  WHERE business_id = $1
  ORDER BY created_at DESC
  `, [businessId]);
        return result.rows;
    }
    async getByCategory(businessId, category) {
        const result = await database_1.db.query(`
  SELECT *
  FROM business_memories
  WHERE business_id = $1
  AND category = $2
  ORDER BY created_at DESC
  `, [
            businessId,
            category
        ]);
        return result.rows;
    }
    async getOne(id) {
        const result = await database_1.db.query(`
  SELECT *
  FROM business_memories
  WHERE id = $1
  LIMIT 1
  `, [id]);
        return result.rows[0] || null;
    }
    async update(id, content) {
        const result = await database_1.db.query(`
  UPDATE business_memories
  SET
    content = $2,
    updated_at = NOW()
  WHERE id = $1
  RETURNING *
  `, [
            id,
            content
        ]);
        return result.rows[0];
    }
    async delete(id) {
        await database_1.db.query(`
  DELETE FROM business_memories
  WHERE id = $1
  `, [id]);
        return true;
    }
}
exports.BusinessMemoryRepository = BusinessMemoryRepository;
