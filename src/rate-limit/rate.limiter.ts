import { redis } from "../config/redis";

export class RateLimiter {

  private window = 60; // seconds
  private limit = 30;  // requests per minute

  async check(businessId: string) {

    const key = `rate:${businessId}`;

    const current = await redis.incr(key);

    if (current === 1) {
      await redis.expire(key, this.window);
    }

    if (current > this.limit) {
      throw new Error("RATE_LIMIT_EXCEEDED");
    }

    return true;
  }
}
