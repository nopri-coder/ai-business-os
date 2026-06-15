import { Request, Response } from "express";
import { DashboardService } from "../services/dashboard.service";
import { BillingEngine } from "../services/billing.engine";

export class DashboardController {

  private dashboard = new DashboardService();
  private billing = new BillingEngine();

  async summary(req: Request, res: Response) {

    const businessId = String(req.params.businessId);

    const data = await this.dashboard.getSummary(
      businessId
    );

    return res.json({
      success: true,
      data
    });
  }

  async analytics(req: Request, res: Response) {

    const businessId = String(req.params.businessId);

    const daily =
      await this.dashboard.getDailyUsage(
        businessId
      );

    const provider =
      await this.dashboard.getProviderStats(
        businessId
      );

    return res.json({
      success: true,
      data: {
        daily,
        provider
      }
    });
  }

  async invoice(req: Request, res: Response) {

    const businessId = String(req.params.businessId);

    const invoice =
      await this.billing.generateInvoice(
        businessId
      );

    await this.billing.saveInvoice(
      invoice
    );

    return res.json({
      success: true,
      invoice
    });
  }
}
