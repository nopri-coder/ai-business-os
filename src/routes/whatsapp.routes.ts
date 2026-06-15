import { Router } from "express";
import { WhatsAppController } from "../controllers/whatsapp.controller";

const router = Router();

const controller =
  new WhatsAppController();

/*
 * Internal webhook
 */
router.post(
  "/webhook",
  controller.webhook.bind(controller)
);

/*
 * Meta webhook
 */
router.post(
  "/meta/webhook",
  controller.metaWebhook.bind(controller)
);

export default router;
