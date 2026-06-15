import { Request, Response } from "express";
import { BillingService } from "../services/billing.service";
import { SubscriptionService } from "../services/subscription.service";
import { AIJobRepository } from "../repositories/ai-job.repository";

export class DashboardController {

  private billing = new BillingService();
  private subscription = new SubscriptionService();
  private jobRepo = new AIJobRepository();

  async summary(req: Request, res: Response) {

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

    } catch (err) {

      console.error(err);

      return res.status(500).json({
        success: false,
        message: "Dashboard error"
      });
    }
  }

  // 🔥 REAL TIME METRICS (V19)
  async metrics(req: Request, res: Response) {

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