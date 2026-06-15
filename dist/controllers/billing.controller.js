"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const billing_service_1 = require("../services/billing.service");
class BillingController {
    billingService = new billing_service_1.BillingService();
    async summary(req, res) {
        try {
            const businessId = String(req.params.businessId);
            if (!businessId) {
                return res.status(400).json({
                    success: false,
                    message: "businessId required"
                });
            }
            const data = await this.billingService.getSummary(businessId);
            return res.json({
                success: true,
                data
            });
        }
        catch (error) {
            console.error("Billing Error:", error);
            return res.status(500).json({
                success: false,
                message: "Internal server error"
            });
        }
    }
}
exports.BillingController = BillingController;
