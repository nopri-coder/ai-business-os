"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingEngine = void 0;
const database_1 = require("../config/database");
class BillingEngine {
    async charge(businessId, tokens) {
        await database_1.db.query(`INSERT INTO billing_usage(business_id, tokens, created_at)
       VALUES ($1,$2,NOW())`, [businessId, tokens]);
    }
    async getUsage(businessId) {
        const res = await database_1.db.query(`SELECT SUM(tokens) as total
       FROM billing_usage
       WHERE business_id=$1`, [businessId]);
        return res.rows[0]?.total || 0;
    }
}
exports.BillingEngine = BillingEngine;
