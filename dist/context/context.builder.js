"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextBuilder = void 0;
const database_1 = require("../config/database");
class ContextBuilder {
    async build(businessId, message) {
        const history = await database_1.db.query(`SELECT message, response
       FROM ai_history
       WHERE business_id = $1
       ORDER BY created_at DESC
       LIMIT 5`, [businessId]);
        const memory = history.rows
            .map(r => `User: ${r.message}\nAI: ${r.response}`)
            .join("\n");
        return `
Business Context:
${memory}

Current Message:
${message}
    `;
    }
}
exports.ContextBuilder = ContextBuilder;
