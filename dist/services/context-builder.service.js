"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextBuilderService = void 0;
const customer_memory_repository_1 = require("../repositories/customer-memory.repository");
const business_memory_repository_1 = require("../repositories/business-memory.repository");
const database_1 = require("../config/database");
class ContextBuilderService {
    memoryRepo = new customer_memory_repository_1.CustomerMemoryRepository();
    businessRepo = new business_memory_repository_1.BusinessMemoryRepository();
    async build(businessId, customerId, currentMessage) {
        const memories = await this.memoryRepo.getByCustomer(businessId, customerId);
        const businessMemories = await this.businessRepo.getByBusiness(businessId);
        const conversations = await database_1.db.query(`
      SELECT role, message
      FROM conversations
      WHERE business_id = $1
      AND customer_id = $2
      ORDER BY created_at DESC
      LIMIT 10
      `, [businessId, customerId]);
        const memoryText = memories.length > 0
            ? memories.map((m) => `- ${m.memory}`).join("\n")
            : "No customer memories";
        const businessText = businessMemories.length > 0
            ? businessMemories
                .map((b) => `[${b.category}] ${b.content}`)
                .join("\n")
            : "No business memories";
        const conversationText = conversations.rows.length > 0
            ? conversations.rows
                .reverse()
                .map((c) => `${c.role}: ${c.message}`)
                .join("\n")
            : "No conversation history";
        return `
=== BUSINESS MEMORY ===
${businessText}

=== CUSTOMER MEMORY ===
${memoryText}

=== CONVERSATION HISTORY ===
${conversationText}

=== CURRENT MESSAGE ===
${currentMessage}
`;
    }
}
exports.ContextBuilderService = ContextBuilderService;
