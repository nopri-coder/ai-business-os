"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppWebhookController = void 0;
const whatsapp_message_queue_1 = require("./whatsapp.message.queue");
const logger_service_1 = require("../observability/logger.service");
const logger = new logger_service_1.LoggerService();
/**
 * =====================================================
 * WHATSAPP WEBHOOK CONTROLLER (QUEUE-FIRST DESIGN)
 * =====================================================
 */
class WhatsAppWebhookController {
    async receive(req, res) {
        try {
            const body = req.body;
            /**
             * =====================================================
             * NORMALIZE MESSAGE PAYLOAD
             * =====================================================
             */
            const message = {
                messageId: body.message_id,
                businessId: body.business_id,
                customerId: body.from,
                phone: body.from,
                text: body.text?.body || "",
                timestamp: Date.now(),
            };
            /**
             * =====================================================
             * VALIDATION GUARD (EMPTY MESSAGE DROP)
             * =====================================================
             */
            if (!message.businessId || !message.phone) {
                logger.log("INVALID_WEBHOOK_PAYLOAD", message);
                return res.status(400).json({ error: "invalid_payload" });
            }
            /**
             * =====================================================
             * PUSH TO QUEUE (NO AI HERE - CRITICAL DESIGN RULE)
             * =====================================================
             */
            await (0, whatsapp_message_queue_1.enqueueMessage)(message);
            return res.status(200).json({
                status: "queued",
                messageId: message.messageId,
            });
        }
        catch (err) {
            logger.error("WEBHOOK_CONTROLLER_ERROR", err);
            return res.status(500).json({
                error: "failed",
            });
        }
    }
}
exports.WhatsAppWebhookController = WhatsAppWebhookController;
