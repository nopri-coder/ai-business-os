"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotaService = void 0;
const quota_repository_1 = require("./quota.repository");
const planetisimal_1 = require("./planetisimal");
const business_ai_config_service_1 = require("../services/business-ai-config.service");
class QuotaService {
    repo = new quota_repository_1.QuotaRepository();
    configService = new business_ai_config_service_1.BusinessAIConfigService();
    today() {
        return new Date().toISOString().split("T")[0];
    }
    async checkLimit(businessId) {
        const config = await this.configService.getByBusinessId(businessId);
        const plan = planetisimal_1.PLANS[config?.plan || "FREE"];
        const usage = await this.repo.getUsage(businessId, this.today());
        const requests = usage?.requests ?? 0;
        const tokens = usage?.tokens ?? 0;
        if (requests >= plan.maxRequestsPerDay) {
            throw new Error("QUOTA_EXCEEDED_REQUESTS");
        }
        if (tokens >= plan.maxTokensPerDay) {
            throw new Error("QUOTA_EXCEEDED_TOKENS");
        }
        return {
            allowed: true,
            plan: plan.name,
            usage: {
                requests,
                tokens,
            },
        };
    }
    async consumeRequest(businessId) {
        await this.repo.incrementRequests(businessId, this.today());
    }
    async consumeTokens(businessId, tokens) {
        await this.repo.incrementTokens(businessId, this.today(), tokens);
    }
}
exports.QuotaService = QuotaService;
