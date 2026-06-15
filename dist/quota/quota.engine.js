"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotaEngine = void 0;
const quota_service_1 = require("../billing/quota.service");
class QuotaEngine {
    quotaService = new quota_service_1.QuotaService();
    async check(params) {
        try {
            await this.quotaService.checkLimit(params.businessId);
            return {
                allowed: true,
            };
        }
        catch (err) {
            return {
                allowed: false,
                reason: err?.message || "QUOTA_EXCEEDED",
            };
        }
    }
    async consume(params) {
        await this.quotaService.consumeRequest(params.businessId);
        if (params.tokens) {
            await this.quotaService.consumeTokens(params.businessId, params.tokens);
        }
    }
}
exports.QuotaEngine = QuotaEngine;
