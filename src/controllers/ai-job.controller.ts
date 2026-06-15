import { Request, Response } from "express";
import { AIJobRepository } from "../repositories/ai-job.repository";

export class AIJobController {
  private repo = new AIJobRepository();

  async getById(req: Request, res: Response) {
    const id = String(req.params.id);

    const job = await this.repo.findById(id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    return res.json({
      success: true,
      job,
    });
  }

  async getByBusiness(req: Request, res: Response) {
    const businessId = String(req.params.businessId);

    const jobs =
      await this.repo.findByBusiness(
        businessId
      );

    return res.json({
      success: true,
      jobs,
    });
  }
}