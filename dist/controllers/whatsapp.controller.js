"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppController = void 0;
const whatsapp_message_repository_1 = require("../repositories/whatsapp-message.repository");
const customer_repository_1 = require("../repositories/customer.repository");
const conversation_repository_1 = require("../repositories/conversation.repository");
const customer_memory_service_1 = require("../services/customer-memory.service");
const ai_queue_1 = require("../queue/ai.queue");
class WhatsAppController {
    whatsappRepo = new whatsapp_message_repository_1.WhatsAppMessageRepository();
    customerRepo = new customer_repository_1.CustomerRepository();
    conversationRepo = new conversation_repository_1.ConversationRepository();
    memoryService = new customer_memory_service_1.CustomerMemoryService();
    async webhook(req, res) {
        try {
            const businessId = req.body.businessId ||
                req.body.business_id;
            const customerPhone = req.body.customerPhone ||
                req.body.from;
            const message = req.body.message ||
                req.body?.text?.body;
            if (!businessId ||
                !customerPhone ||
                !message) {
                return res.status(400).json({
                    success: false,
                    message: "Missing fields",
                });
            }
            const rawMessage = await this.whatsappRepo.create({
                businessId,
                customerPhone,
                message,
            });
            let customer = await this.customerRepo.findByPhone(businessId, customerPhone);
            if (!customer) {
                customer =
                    await this.customerRepo.create(businessId, customerPhone);
                console.log("✅ Customer created:", customer.id);
            }
            await this.conversationRepo.create({
                businessId,
                customerId: customer.id,
                role: "customer",
                message,
            });
            await this.memoryService.extractAndStore(businessId, customer.id, message);
            const job = await (0, ai_queue_1.addAIJob)({
                businessId,
                customerId: customer.id,
                message,
                provider: "gemini",
                priority: 1,
            });
            return res.json({
                success: true,
                status: "queued",
                customerId: customer.id,
                messageId: rawMessage.id,
                jobId: job.id,
            });
        }
        catch (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                error: err instanceof Error
                    ? err.message
                    : "Unknown error",
            });
        }
    }
    async metaWebhook(req, res) {
        return this.webhook(req, res);
    }
}
exports.WhatsAppController = WhatsAppController;
