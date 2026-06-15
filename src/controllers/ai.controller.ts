import { Request, Response } from "express";
import { BusinessAIConfigService } from "../services/business-ai-config.service";
import { CacheService } from "../services/cache.service";
import { addAIJob } from "../queue/ai.queue";
import { AIJobRepository } from "../repositories/ai-job.repository";
import crypto from "crypto";

export class AIController {

private configService = new BusinessAIConfigService();
private cacheService = new CacheService();
private jobRepo = new AIJobRepository();

async chat(req: Request, res: Response) {

try {

  const {
    businessId,
    customerId,
    message,
  } = req.body;

  if (!businessId || !customerId || !message) {
    return res.status(400).json({
      success: false,
      message:
        "businessId, customerId and message are required",
    });
  }

  const cached =
    await this.cacheService.get(
      businessId,
      message
    );

  if (cached) {
    return res.json({
      success: true,
      cached: true,
      ...cached,
    });
  }

  const config =
    await this.configService.getByBusinessId(
      businessId
    );

  if (!config) {
    return res.status(404).json({
      success: false,
      message:
        "Business AI config not found",
    });
  }

  const priorityMap: Record<string, number> = {
    openai: 1,
    gemini: 3,
    grok: 5,
  };

  const priority =
    priorityMap[config.provider] ?? 5;

  const jobId =
    crypto.randomUUID();

  await this.jobRepo.create({
    id: jobId,
    businessId,
    provider: config.provider,
    prompt: message,
  });

  const job =
    await addAIJob({
      businessId,
      customerId,
      message,
      provider: config.provider,
      priority,
    });

  return res.json({
    success: true,
    queued: true,
    jobId,
    bullJobId: job.id,
    provider: config.provider,
  });

} catch (err) {

  console.error(err);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
}

}
}
