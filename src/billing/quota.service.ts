import { QuotaRepository } from "./quota.repository";
import { PLANS } from "./planetisimal";
import { BusinessAIConfigService } from "../services/business-ai-config.service";

export class QuotaService {
private repo = new QuotaRepository();
private configService = new BusinessAIConfigService();

private today(): string {
return new Date().toISOString().split("T")[0];
}

async checkLimit(businessId: string) {
const config =
await this.configService.getByBusinessId(
businessId
);

const plan =
  PLANS[config?.plan || "FREE"];

const usage =
  await this.repo.getUsage(
    businessId,
    this.today()
  );

const requests =
  usage?.requests ?? 0;

const tokens =
  usage?.tokens ?? 0;

if (
  requests >= plan.maxRequestsPerDay
) {
  throw new Error(
    "QUOTA_EXCEEDED_REQUESTS"
  );
}

if (
  tokens >= plan.maxTokensPerDay
) {
  throw new Error(
    "QUOTA_EXCEEDED_TOKENS"
  );
}

return {
  allowed: true,
  plan: plan.name,
  usage: {
    requests,
    tokens,
  },
};

}

async consumeRequest(
businessId: string
) {
await this.repo.incrementRequests(
businessId,
this.today()
);
}

async consumeTokens(
businessId: string,
tokens: number
) {
await this.repo.incrementTokens(
businessId,
this.today(),
tokens
);
}
}
