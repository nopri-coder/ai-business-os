import { redis } from "../../config/redis";

export class DagLearningStore {
  private prefix = "swarm:dag:learn:";

  private key(planId: string) {
    return `${this.prefix}${planId}`;
  }

  async record(planId: string, data: any) {
    const existing = await this.get(planId);

    const updated = {
      history: [...(existing?.history || []), data],
      updatedAt: Date.now(),
    };

    await redis.set(this.key(planId), JSON.stringify(updated));
    return updated;
  }

  async get(planId: string) {
    const data = await redis.get(this.key(planId));
    return data ? JSON.parse(data) : null;
  }
}
