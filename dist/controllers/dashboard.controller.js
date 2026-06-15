"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const billing_service_1 = require("../services/billing.service");
const subscription_service_1 = require("../services/subscription.service");
const ai_job_repository_1 = require("../repositories/ai-job.repository");
class DashboardController {
    billing = new billing_service_1.BillingService();
    subscription = new subscription_service_1.SubscriptionService();
    jobRepo = new ai_job_repository_1.AIJobRepository();
    async summary(req, res) {
        try {
            const businessId = String(req.params.businessId);
            const billing = await this.billing.getSummary(businessId);
            const plan = await this.subscription.getPlan(businessId);
            const jobs = await this.jobRepo.getRecent(businessId);
            return res.json({
                success: true,
                plan,
                billing,
                jobs
            });
        }
        catch (err) {
            console.error(err);
            return res.status(500).json({
                success: false,
                message: "Dashboard error"
            });
        }
    }
    // 🔥 REAL TIME METRICS (V19)
    async metrics(req, res) {
        const businessId = String(req.params.businessId);
        const billing = await this.billing.getSummary(businessId);
        const totalCost = billing.reduce((sum, b) => sum + Number(b.total_cost), 0);
        const totalRequests = billing.reduce((sum, b) => sum + Number(b.total_requests), 0);
        return res.json({
            success: true,
            metrics: {
                totalCost,
                totalRequests
            }
        });
    }
}
exports.DashboardController = DashboardController;
