"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BusinessAIConfigService = void 0;
const crypto_1 = require("crypto");
const business_ai_config_repository_1 = require("../repositories/business-ai-config.repository");
class BusinessAIConfigService {
    repository = new business_ai_config_repository_1.BusinessAIConfigRepository();
    async getByBusinessId(businessId) {
        return this.repository.findByBusinessId(businessId);
    }
    async getOrDefault(businessId) {
        const config = await this.getByBusinessId(businessId);
        if (config) {
            return config;
        }
        return {
            plan: "FREE",
            provider: "gemini",
            model: "gemini-2.5-flash",
            temperature: 0.7,
            maxTokens: 4096,
        };
    }
    async create(data) {
        return this.repository.create({
            id: (0, crypto_1.randomUUID)(),
            ...data,
        });
    }
}
exports.BusinessAIConfigService = BusinessAIConfigService;
