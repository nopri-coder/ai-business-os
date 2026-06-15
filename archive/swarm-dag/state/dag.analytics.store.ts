import { redis } from "../../config/redis";

export class DagAnalyticsStore {
  private key(planId: string) {
    return `dag:analytics:${planId}`;
  }

  async record(event: {
    planId: string;
    nodeId: string;
    duration: number;
    failed?: boolean;
  }) {
    await redis.lpush(
      this.key(event.planId),
      JSON.stringify({
        ...event,
        ts: Date.now(),
      })
    );

    await redis.ltrim(this.key(event.planId), 0, 2000);
  }

  async getPlanHistory(planId: string) {
    const logs = await redis.lrange(this.key(planId), 0, -1);

    return logs.map((l) => JSON.parse(l));
  }
}
