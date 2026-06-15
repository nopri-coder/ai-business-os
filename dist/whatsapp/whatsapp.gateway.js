"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const whatsapp_webhook_controller_1 = require("./whatsapp.webhook.controller");
const tenant_router_1 = require("./dispatcher/tenant.router");
const logger_service_1 = require("../observability/logger.service");
const router = express_1.default.Router();
const controller = new whatsapp_webhook_controller_1.WhatsAppWebhookController();
const tenantRouter = new tenant_router_1.TenantRouter();
const logger = new logger_service_1.LoggerService();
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
        const tenant = await tenantRouter.resolveByPhone(phone);
        if (!tenant) {
            logger.log("WEBHOOK_TENANT_NOT_FOUND", { phone });
            return res.status(404).json({ error: "tenant_not_found" });
        }
        tenantRouter.validateTenant(tenant);
        /**
         * 2. FORWARD TO CONTROLLER
         */
        return controller.receive(req, res);
    }
    catch (err) {
        logger.error("WEBHOOK_GATEWAY_ERROR", err);
        return res.status(500).json({
            error: "gateway_failed",
        });
    }
});
exports.default = router;
