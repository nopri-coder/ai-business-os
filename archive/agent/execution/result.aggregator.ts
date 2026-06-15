import { ExecutionResult } from "./execution.types";

export class ResultAggregator {
  private results = new Map<string, ExecutionResult>();

  add(result: ExecutionResult) {
    this.results.set(result.taskId, result);
  }

  getAll() {
    return Array.from(this.results.values());
  }

  merge(): string {
    const outputs = this.getAll().map(r => r.output);

    // SIMPLE V1 MERGE STRATEGY
    return outputs.join("\n\n");
  }
}
