import { redis } from "../config/redis";

export class CacheService {

  private ttl = 60 * 60; // 1 jam

  generateKey(businessId: string, message: string) {
    return `ai:${businessId}:${Buffer.from(message).toString("base64")}`;
  }

  async get(businessId: string, message: string) {
    const key = this.generateKey(businessId, message);
    const cached = await redis.get(key);

    if (!cached) return null;

    return JSON.parse(cached);
  }

  async set(businessId: string, message: string, data: any) {
    const key = this.generateKey(businessId, message);

    await redis.set(
      key,
      JSON.stringify(data),
      "EX",
      this.ttl
    );
  }
}
