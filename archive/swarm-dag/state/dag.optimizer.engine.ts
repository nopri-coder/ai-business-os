import { DagMetricsAnalyzer } from "./dag.metrics.analyzer";
import { DagLearningStore } from "./dag.learning.store";

export class DagOptimizerEngine {
  private analyzer = new DagMetricsAnalyzer();

  constructor(private store: DagLearningStore) {}

  async optimize(planId: string, executions: any[]) {
    const metrics = this.analyzer.analyze(executions);

    const learning = await this.store.record(planId, {
      metrics,
      timestamp: Date.now(),
    });

    return {
      metrics,
      recommendation: {
        parallelism: metrics.avgTime > 2000 ? 4 : 1,
        retryBoost: metrics.successRate < 0.7,
        pruneNodes: metrics.retryRate > 0.3 ? ["low-confidence"] : [],
      },
      learning,
    };
  }
}
