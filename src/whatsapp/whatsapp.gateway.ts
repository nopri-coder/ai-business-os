import express from "express";
import { WhatsAppWebhookController } from "./whatsapp.webhook.controller";
import { TenantRouter } from "./dispatcher/tenant.router";
import { LoggerService } from "../observability/logger.service";

const router = express.Router();

const controller = new WhatsAppWebhookController();
const tenantRouter = new TenantRouter();
const logger = new LoggerService();

/**
 * =====================================================
 * WHATSAPP WEBHOOK ENTRY POINT (PRODUCTION GATEWAY)
 * =====================================================
 */
router.post("/webhook/whatsapp", async (req, res) => {

  try {

    const phone = req.body?.from;

    /**
     * 1. TENANT RESOLUTION (EARLY DROP IF INVALID)
     */
    const tenant =
      await tenantRouter.resolveByPhone(phone);

    if (!tenant) {
      logger.log("WEBHOOK_TENANT_NOT_FOUND", { phone });
      return res.status(404).json({ error: "tenant_not_found" });
    }

    tenantRouter.validateTenant(tenant);

    /**
     * 2. FORWARD TO CONTROLLER
     */
    return controller.receive(req, res);

  } catch (err) {

    logger.error("WEBHOOK_GATEWAY_ERROR", err);

    return res.status(500).json({
      error: "gateway_failed",
    });
  }
});

export default router;
