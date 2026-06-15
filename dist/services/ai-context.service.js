"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIContextService = void 0;
const context_builder_service_1 = require("./context-builder.service");
class AIContextService {
    builder = new context_builder_service_1.ContextBuilderService();
    async buildPrompt(businessId, customerId, message) {
        const context = await this.builder.build(businessId, customerId, message);
        return `
You are an AI assistant.

Use customer memories and
conversation history.

${context}
`;
    }
}
exports.AIContextService = AIContextService;
