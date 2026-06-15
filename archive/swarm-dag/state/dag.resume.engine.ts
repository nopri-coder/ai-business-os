import { DagStateStore } from "./dag.state.store";

export class DagResumeEngine {
  constructor(private store: DagStateStore) {}

  async resume(planId: string) {
    const state = await this.store.get(planId);
    if (!state) return null;

    const pendingNodes = Object.values(state.nodes).filter(
      (n: any) => n.status !== "done"
    );

    return {
      planId,
      nodes: pendingNodes,
    };
  }

  async recoverFailedNode(planId: string, nodeId: string) {
    await this.store.updateNode(planId, nodeId, {
      status: "pending",
      retries: 0,
    });
  }

  async getCrashReport(planId: string) {
    const state = await this.store.get(planId);
    if (!state) return null;

    const nodes = Object.values(state.nodes);

    return {
      totalNodes: nodes.length,
      failed: nodes.filter((n: any) => n.status === "failed").length,
      running: nodes.filter((n: any) => n.status === "running").length,
      done: nodes.filter((n: any) => n.status === "done").length,
    };
  }
}
