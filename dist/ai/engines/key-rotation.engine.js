"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KeyRotationEngine = void 0;
const ai_provider_key_service_1 = require("../../services/ai-provider-key.service");
class KeyRotationEngine {
    service = new ai_provider_key_service_1.AIProviderKeyService();
    async getNextKey(provider) {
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
    async markUsage(keyId) {
        await this.service.incrementUsage(keyId);
    }
    async disableKey(keyId) {
        await this.service.disableKey(keyId);
    }
    async getHealthyKey(provider) {
        const keys = await this.service.getAvailableKeys(provider);
        if (!keys.length)
            return null;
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
exports.KeyRotationEngine = KeyRotationEngine;
