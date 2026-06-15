import { db } from "../config/database";

export class QuotaService {
async checkQuota(businessId: string) {
const result = await db.query(
"SELECT * FROM billing_quotas WHERE business_id = $1",
[businessId]
);

return result.rows[0];

}

async getQuota(businessId: string) {
return this.checkQuota(businessId);
}

async getUsage(businessId: string) {
const quota = await this.checkQuota(businessId);

return {
  totalRequests: quota?.used_requests ?? 0,
  dailyRequests: quota?.daily_requests ?? 0,
  totalCost: quota?.used_cost ?? 0,
  totalTokens: quota?.used_tokens ?? 0,
};

}

async consume(businessId: string, tokens: number) {
await db.query(
"UPDATE billing_quotas SET used_tokens = used_tokens + $2 WHERE business_id = $1",
[businessId, tokens]
);
}

async incrementUsage(
businessId: string,
cost: number
) {
await db.query(
"UPDATE billing_quotas SET used_cost = COALESCE(used_cost, 0) + $2, used_requests = COALESCE(used_requests, 0) + 1 WHERE business_id = $1",
[businessId, cost]
);
}
}