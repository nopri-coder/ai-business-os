import { Request, Response } from "express";
import { BillingService } from "../services/billing.service";

export class BillingController {

  private billingService = new BillingService();

  async summary(req: Request, res: Response) {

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

    } catch (error) {

      console.error("Billing Error:", error);

      return res.status(500).json({
        success: false,
        message: "Internal server error"
      });
    }
  }
}
