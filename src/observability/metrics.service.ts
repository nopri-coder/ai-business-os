export class MetricsService {

  private memory: Map<string, any> = new Map();

  increment(key: string, value: number = 1) {
    const current = this.memory.get(key) || 0;
    this.memory.set(key, current + value);
  }

  recordCost(businessId: string, cost: number) {
    const key = `cost:${businessId}`;
    this.increment(key, cost);
  }

  recordUsage(businessId: string) {
    const key = `usage:${businessId}`;
    this.increment(key);
  }

  getMetrics() {
    return Object.fromEntries(this.memory);
  }
}
