import { redis } from "../../config/redis";

export class DagStateStore {
  private prefix = "swarm:dag:";

  private key(planId: string) {
    return `${this.prefix}${planId}`;
  }

  async create(planId: string, state: any) {
    await redis.set(this.key(planId), JSON.stringify(state));
  }

  async get(planId: string) {
    const data = await redis.get(this.key(planId));
    return data ? JSON.parse(data) : null;
  }

  async update(planId: string, patch: any) {
    const current = await this.get(planId);

    const updated = {
      ...current,
      ...patch,
      updatedAt: Date.now(),
    };

    await redis.set(this.key(planId), JSON.stringify(updated));

    return updated;
  }

  async delete(planId: string) {
    await redis.del(this.key(planId));
  }
}
