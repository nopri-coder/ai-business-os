import { Request, Response } from "express";
import { enqueueMessage } from "./whatsapp.message.queue";
import { LoggerService } from "../observability/logger.service";

const logger = new LoggerService();

/**
 * =====================================================
 * WHATSAPP WEBHOOK CONTROLLER (QUEUE-FIRST DESIGN)
 * =====================================================
 */
export class WhatsAppWebhookController {

  async receive(req: Request, res: Response) {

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
      await enqueueMessage(message);

      return res.status(200).json({
        status: "queued",
        messageId: message.messageId,
      });

    } catch (err) {

      logger.error("WEBHOOK_CONTROLLER_ERROR", err);

      return res.status(500).json({
        error: "failed",
      });
    }
  }
}
