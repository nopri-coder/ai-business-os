"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessageContextBuilder = void 0;
const database_1 = require("../../config/database");
/**
 * Build AI-ready context for WhatsApp message
 */
class MessageContextBuilder {
    async build(params) {
        const { tenant, customerId, message } = params;
        /**
         * Get customer history
         */
        const history = await database_1.db.query(`
      SELECT message, response
      FROM whatsapp_conversations
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT 10
      `, [tenant.businessId, customerId]);
        /**
         * Get business config
         */
        const businessConfig = tenant.config;
        /**
         * Build AI prompt context
         */
        const context = {
            tenant: {
                businessId: tenant.businessId,
                plan: tenant.plan,
            },
            businessConfig,
            customerHistory: history.rows,
            currentMessage: message,
            instructions: `
You are WhatsApp AI assistant for business ${tenant.businessId}.
Be concise, helpful, and sales-aware.
      `.trim(),
        };
        return context;
    }
}
exports.MessageContextBuilder = MessageContextBuilder;
