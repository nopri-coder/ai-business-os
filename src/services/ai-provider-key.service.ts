import { AIProviderKeyRepository } from "../repositories/ai-provider-key.repository";
import { db } from "../config/database";

export class AIProviderKeyService {

  private repository = new AIProviderKeyRepository();

  // ambil key dari repository (clean abstraction)
  async getAvailableKeys(provider: string) {
    return this.repository.findAvailable(provider);
  }

  async incrementUsage(id: string) {
    return this.repository.incrementUsage(id);
  }

  async disableKey(id: string) {
    return this.repository.disableKey(id);
  }

  // OPTIONAL: fallback langsung SQL (bypass repository)
  async getAvailableKeysRaw(provider: string) {
    const result = await db.query(
      `SELECT * FROM ai_provider_keys
       WHERE provider = $1
       AND status = 'active'
       AND current_usage < daily_limit
       ORDER BY priority ASC, current_usage ASC`,
      [provider]
    );

    return result.rows;
  }
}
