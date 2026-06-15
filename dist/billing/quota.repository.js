"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QuotaRepository = void 0;
const database_1 = require("../config/database");
class QuotaRepository {
    async getUsage(businessId, date) {
        const result = await database_1.db.query(`
      SELECT *
      FROM usage_quota
      WHERE business_id = $1
      AND date = $2
      `, [businessId, date]);
        return (result.rows[0] ||
            {
                requests: 0,
                tokens: 0,
            });
    }
    async incrementRequests(businessId, date) {
        await database_1.db.query(`
      INSERT INTO usage_quota (business_id, date, requests)
      VALUES ($1, $2, 1)
      ON CONFLICT (business_id, date)
      DO UPDATE SET requests = usage_quota.requests + 1
      `, [businessId, date]);
    }
    async incrementTokens(businessId, date, tokens) {
        await database_1.db.query(`
      INSERT INTO usage_quota (business_id, date, tokens)
      VALUES ($1, $2, $3)
      ON CONFLICT (business_id, date)
      DO UPDATE SET tokens = usage_quota.tokens + $3
      `, [businessId, date, tokens]);
    }
}
exports.QuotaRepository = QuotaRepository;
