"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const dashboard_service_1 = require("../services/dashboard.service");
const billing_engine_1 = require("../services/billing.engine");
class DashboardController {
    dashboard = new dashboard_service_1.DashboardService();
    billing = new billing_engine_1.BillingEngine();
    async summary(req, res) {
        const businessId = String(req.params.businessId);
        const data = await this.dashboard.getSummary(businessId);
        return res.json({
            success: true,
            data
        });
    }
    async analytics(req, res) {
        const businessId = String(req.params.businessId);
        const daily = await this.dashboard.getDailyUsage(businessId);
        const provider = await this.dashboard.getProviderStats(businessId);
        return res.json({
            success: true,
            data: {
                daily,
                provider
            }
        });
    }
    async invoice(req, res) {
        const businessId = String(req.params.businessId);
        const invoice = await this.billing.generateInvoice(businessId);
        await this.billing.saveInvoice(invoice);
        return res.json({
            success: true,
            invoice
        });
    }
}
exports.DashboardController = DashboardController;
