"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorMemoryService = void 0;
const database_1 = require("../config/database");
class VectorMemoryService {
    // =========================
    // STORE MEMORY (embedding ready)
    // =========================
    async store(businessId, text, embedding) {
        await database_1.db.query(`
      INSERT INTO ai_memory(
        business_id,
        content,
        embedding
      )
      VALUES ($1, $2, $3)
      `, [businessId, text, embedding]);
    }
    // =========================
    // SEMANTIC SEARCH
    // =========================
    async search(businessId, embedding) {
        const result = await database_1.db.query(`
      SELECT content
      FROM ai_memory
      WHERE business_id = $1
      ORDER BY embedding <-> $2
      LIMIT 5
      `, [businessId, embedding]);
        return result.rows.map((r) => r.content);
    }
}
exports.VectorMemoryService = VectorMemoryService;
