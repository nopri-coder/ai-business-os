import { DagStateStore } from "./dag.state.store";
import { DagAnalyticsStore } from "./dag.analytics.store";

export class DagLearningEngine {
  constructor(
    private stateStore: DagStateStore,
    private analytics: DagAnalyticsStore
  ) {}

  async analyze(planId: string) {
    const history = await this.analytics.getPlanHistory(planId);
    if (!history.length) return null;

    let totalLatency = 0;
    let failures = 0;

    const nodeStats: Record<string, number> = {};

    for (const h of history) {
      totalLatency += h.duration;
      if (h.failed) failures++;
      nodeStats[h.nodeId] = (nodeStats[h.nodeId] || 0) + h.duration;
    }

    return {
      avgLatency: totalLatency / history.length,
      failureRate: failures / history.length,
      hotNodes: Object.entries(nodeStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([n]) => n),
    };
  }

  async optimize(planId: string) {
    const state = await this.stateStore.get(planId);
    const analysis = await this.analyze(planId);

    if (!state || !analysis) return state;

    const nodes = { ...state.nodes };

    for (const hot of analysis.hotNodes) {
      if (nodes[hot]) nodes[hot].priority = 100;
    }

    for (const n of Object.values(nodes)) {
      if ((n as any).retries > 2) (n as any).priority = 10;
    }

    const updated = {
      ...state,
      nodes,
      optimizedAt: Date.now(),
      learning: analysis,
    };

    await this.stateStore.update(planId, updated);

    return updated;
  }
}
