"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryService = void 0;
const customer_memory_repository_1 = require("../repositories/customer-memory.repository");
const conversation_repository_1 = require("../repositories/conversation.repository");
class MemoryService {
    memoryRepo = new customer_memory_repository_1.CustomerMemoryRepository();
    conversationRepo = new conversation_repository_1.ConversationRepository();
    async buildContext(businessId, customerId) {
        const memory = await this.memoryRepo.getByCustomer(businessId, customerId);
        const history = await this.conversationRepo.getLastMessages(businessId, customerId, 20);
        return {
            memory,
            history,
        };
    }
}
exports.MemoryService = MemoryService;
