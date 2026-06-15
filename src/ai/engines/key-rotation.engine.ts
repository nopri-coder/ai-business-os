import { AIProviderKeyService } from "../../services/ai-provider-key.service";

export class KeyRotationEngine {

  private service = new AIProviderKeyService();

  async getNextKey(provider: string) {

    const keys = await this.service.getAvailableKeys(provider);

    if (!keys.length) {
      throw new Error(`No active keys for ${provider}`);
    }

    const sorted = keys
      .filter(k => k.current_usage < k.daily_limit)
      .sort((a, b) => {

        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }

        return a.current_usage - b.current_usage;
      });

    if (!sorted.length) {
      throw new Error(`All keys exhausted for ${provider}`);
    }

    return sorted[0];
  }

  async markUsage(keyId: string) {
    await this.service.incrementUsage(keyId);
  }

  async disableKey(keyId: string) {
    await this.service.disableKey(keyId);
  }

  async getHealthyKey(provider: string) {

    const keys = await this.service.getAvailableKeys(provider);

    if (!keys.length) return null;

    const sorted = keys
      .filter(k => k.status === "active")
      .sort((a, b) => {

        if (a.current_usage !== b.current_usage) {
          return a.current_usage - b.current_usage;
        }

        return a.priority - b.priority;
      });

    return sorted[0] || null;
  }
}
