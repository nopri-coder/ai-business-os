"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderKeyRepository = void 0;
const database_1 = require("../config/database");
class AIProviderKeyRepository {
    async findAvailable(provider) {
        const result = await database_1.db.query(`
      SELECT *
      FROM ai_provider_keys
      WHERE provider = $1
      AND status = 'active'
      ORDER BY priority ASC
      `, [provider]);
        return result.rows;
    }
    async incrementUsage(id) {
        await database_1.db.query(`
      UPDATE ai_provider_keys
      SET current_usage =
          current_usage + 1
      WHERE id = $1
      `, [id]);
    }
    async disableKey(id) {
        await database_1.db.query(`
      UPDATE ai_provider_keys
      SET status = 'disabled'
      WHERE id = $1
      `, [id]);
    }
}
exports.AIProviderKeyRepository = AIProviderKeyRepository;
