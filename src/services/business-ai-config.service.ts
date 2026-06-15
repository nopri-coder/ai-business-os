import { randomUUID } from "crypto";

import { BusinessAIConfigRepository }
from "../repositories/business-ai-config.repository";

export class BusinessAIConfigService {
  private repository =
    new BusinessAIConfigRepository();

  async getByBusinessId(
    businessId: string
  ) {
    return this.repository.findByBusinessId(
      businessId
    );
  }

  async getOrDefault(
    businessId: string
  ) {
    const config =
      await this.getByBusinessId(
        businessId
      );

    if (config) {
      return config;
    }

    return {
      plan: "FREE",
      provider: "gemini",
      model: "gemini-2.5-flash",
      temperature: 0.7,
      maxTokens: 4096,
    };
  }

  async create(data: {
    businessId: string;
    provider: string;
    model: string;
    temperature: number;
    maxTokens: number;
  }) {
    return this.repository.create({
      id: randomUUID(),
      ...data,
    });
  }
}
