"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsageTracker = void 0;
const database_1 = require("../config/database");
class UsageTracker {
    async track(data) {
        await database_1.db.query(`
      INSERT INTO usage_logs(
        tenant_id,
        tokens,
        model,
        created_at
      )
      VALUES ($1,$2,$3,NOW())
      `, [data.tenantId, data.tokens, data.model]);
    }
}
exports.UsageTracker = UsageTracker;
