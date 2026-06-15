import { redis } from "../../config/redis";

export class DagCheckpoint {
  private prefix = "swarm:dag:checkpoint:";

  private key(planId: string) {
    return `${this.prefix}${planId}`;
  }

  async save(planId: string, state: any) {
    await redis.set(
      this.key(planId),
      JSON.stringify({
        state,
        savedAt: Date.now(),
      })
    );
  }

  async load(planId: string) {
    const data = await redis.get(this.key(planId));
    return data ? JSON.parse(data) : null;
  }
}
