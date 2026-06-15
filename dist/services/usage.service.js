"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsageService = void 0;
const database_1 = require("../config/database");
class UsageService {
    async trackRequest(params) {
        await database_1.db.query(`INSERT INTO ai_usage_logs
       (business_id, provider, key_id, created_at)
       VALUES ($1, $2, $3, NOW())`, [
            params.businessId,
            params.provider,
            params.keyId
        ]);
    }
}
exports.UsageService = UsageService;
