"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsService = void 0;
class MetricsService {
    memory = new Map();
    increment(key, value = 1) {
        const current = this.memory.get(key) || 0;
        this.memory.set(key, current + value);
    }
    recordCost(businessId, cost) {
        const key = `cost:${businessId}`;
        this.increment(key, cost);
    }
    recordUsage(businessId) {
        const key = `usage:${businessId}`;
        this.increment(key);
    }
    getMetrics() {
        return Object.fromEntries(this.memory);
    }
}
exports.MetricsService = MetricsService;
