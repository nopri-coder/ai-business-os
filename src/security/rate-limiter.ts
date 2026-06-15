const memoryStore = new Map<string, { count: number; resetAt: number }>();

export class RateLimiter {

  limit(key: string, maxRequests = 20, windowMs = 60_000) {

    const now = Date.now();
    const record = memoryStore.get(key);

    if (!record || now > record.resetAt) {
      memoryStore.set(key, {
        count: 1,
        resetAt: now + windowMs
      });
      return true;
    }

    if (record.count >= maxRequests) {
      return false;
    }

    record.count += 1;
    memoryStore.set(key, record);

    return true;
  }
}
