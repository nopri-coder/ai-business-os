export class DagMetricsAnalyzer {
  analyze(executions: any[]) {
    const total = executions.length;

    const failed = executions.filter(e => e.status === "failed").length;
    const success = total - failed;

    const avgTime =
      executions.reduce((a, b) => a + (b.duration || 0), 0) / (total || 1);

    const retryRate =
      executions.filter(e => e.retries > 0).length / (total || 1);

    return {
      total,
      success,
      failed,
      successRate: success / (total || 1),
      avgTime,
      retryRate,
    };
  }
}
