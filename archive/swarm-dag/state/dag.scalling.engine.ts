import { redis } from "../../config/redis";

export class DagScalingEngine {
  private key = "dag:metrics";

  async recordNodeExecution(planId: string, duration: number) {
    await redis.lpush(
      this.key,
      JSON.stringify({
        planId,
        duration,
        ts: Date.now(),
      })
    );

    await redis.ltrim(this.key, 0, 1000);
  }

  async getAverageLoad() {
    const logs = await redis.lrange(this.key, 0, 100);

    const parsed = logs.map((l) => JSON.parse(l));

    const avg =
      parsed.reduce((acc, v) => acc + v.duration, 0) /
      (parsed.length || 1);

    return avg;
  }

  /**
   * Auto scaling decision engine
   */
  async shouldScaleUp(): Promise<boolean> {
    const avg = await this.getAverageLoad();

    return avg > 1500; // ms threshold
  }

  async shouldScaleDown(): Promise<boolean> {
    const avg = await this.getAverageLoad();

    return avg < 300;
  }
}
