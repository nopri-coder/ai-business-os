"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotaService = void 0;
const database_1 = require("../config/database");
class QuotaService {
    async checkQuota(businessId) {
        const result = await database_1.db.query("SELECT * FROM billing_quotas WHERE business_id = $1", [businessId]);
        return result.rows[0];
    }
    async getQuota(businessId) {
        return this.checkQuota(businessId);
    }
    async getUsage(businessId) {
        const quota = await this.checkQuota(businessId);
        return {
            totalRequests: quota?.used_requests ?? 0,
            dailyRequests: quota?.daily_requests ?? 0,
            totalCost: quota?.used_cost ?? 0,
            totalTokens: quota?.used_tokens ?? 0,
        };
    }
    async consume(businessId, tokens) {
        await database_1.db.query("UPDATE billing_quotas SET used_tokens = used_tokens + $2 WHERE business_id = $1", [businessId, tokens]);
    }
    async incrementUsage(businessId, cost) {
        await database_1.db.query("UPDATE billing_quotas SET used_cost = COALESCE(used_cost, 0) + $2, used_requests = COALESCE(used_requests, 0) + 1 WHERE business_id = $1", [businessId, cost]);
    }
}
exports.QuotaService = QuotaService;
