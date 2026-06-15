"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const whatsapp_controller_1 = require("../controllers/whatsapp.controller");
const router = (0, express_1.Router)();
const controller = new whatsapp_controller_1.WhatsAppController();
/*
 * Internal webhook
 */
router.post("/webhook", controller.webhook.bind(controller));
/*
 * Meta webhook
 */
router.post("/meta/webhook", controller.metaWebhook.bind(controller));
exports.default = router;
