import { Request, Response } from "express";

import { WhatsAppMessageRepository } from "../repositories/whatsapp-message.repository";
import { CustomerRepository } from "../repositories/customer.repository";
import { ConversationRepository } from "../repositories/conversation.repository";

import { CustomerMemoryService } from "../services/customer-memory.service";

import { addAIJob } from "../queue/ai.queue";

export class WhatsAppController {
  private whatsappRepo =
    new WhatsAppMessageRepository();

  private customerRepo =
    new CustomerRepository();

  private conversationRepo =
    new ConversationRepository();

  private memoryService =
    new CustomerMemoryService();

  async webhook(
    req: Request,
    res: Response
  ) {
    try {
      const businessId =
        req.body.businessId ||
        req.body.business_id;

      const customerPhone =
        req.body.customerPhone ||
        req.body.from;

      const message =
        req.body.message ||
        req.body?.text?.body;

      if (
        !businessId ||
        !customerPhone ||
        !message
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Missing fields",
        });
      }

      const rawMessage =
        await this.whatsappRepo.create({
          businessId,
          customerPhone,
          message,
        });

      let customer =
        await this.customerRepo.findByPhone(
          businessId,
          customerPhone
        );

      if (!customer) {
        customer =
          await this.customerRepo.create(
            businessId,
            customerPhone
          );

        console.log(
          "✅ Customer created:",
          customer.id
        );
      }

      await this.conversationRepo.create({
        businessId,
        customerId: customer.id,
        role: "customer",
        message,
      });

      await this.memoryService.extractAndStore(
        businessId,
        customer.id,
        message
      );

      const job =
        await addAIJob({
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
    } catch (err) {
      console.error(err);

      return res.status(500).json({
        success: false,
        error:
          err instanceof Error
            ? err.message
            : "Unknown error",
      });
    }
  }

  async metaWebhook(
    req: Request,
    res: Response
  ) {
    return this.webhook(req, res);
  }
}
