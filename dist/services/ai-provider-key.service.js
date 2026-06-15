"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderKeyService = void 0;
const ai_provider_key_repository_1 = require("../repositories/ai-provider-key.repository");
const database_1 = require("../config/database");
class AIProviderKeyService {
    repository = new ai_provider_key_repository_1.AIProviderKeyRepository();
    // ambil key dari repository (clean abstraction)
    async getAvailableKeys(provider) {
        return this.repository.findAvailable(provider);
    }
    async incrementUsage(id) {
        return this.repository.incrementUsage(id);
    }
    async disableKey(id) {
        return this.repository.disableKey(id);
    }
    // OPTIONAL: fallback langsung SQL (bypass repository)
    async getAvailableKeysRaw(provider) {
        const result = await database_1.db.query(`SELECT * FROM ai_provider_keys
       WHERE provider = $1
       AND status = 'active'
       AND current_usage < daily_limit
       ORDER BY priority ASC, current_usage ASC`, [provider]);
        return result.rows;
    }
}
exports.AIProviderKeyService = AIProviderKeyService;
