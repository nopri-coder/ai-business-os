"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAGService = void 0;
const database_1 = require("../config/database");
class RAGService {
    async saveContext(businessId, text) {
        await database_1.db.query(`INSERT INTO ai_memory (business_id, content)
       VALUES ($1, $2)`, [businessId, text]);
    }
    async searchContext(businessId, query) {
        const result = await database_1.db.query(`SELECT content FROM ai_memory
       WHERE business_id=$1
       ORDER BY created_at DESC
       LIMIT 5`, [businessId]);
        return result.rows;
    }
}
exports.RAGService = RAGService;
