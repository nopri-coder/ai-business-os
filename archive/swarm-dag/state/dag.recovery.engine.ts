import { DagCheckpoint } from "./dag.checkpoint";

export class DagRecoveryEngine {
  constructor(private checkpoint: DagCheckpoint) {}

  async recover(planId: string) {
    const snapshot = await this.checkpoint.load(planId);
    if (!snapshot) return null;

    const state = snapshot.state;

    const recoverableNodes = Object.values(state.nodes).filter(
      (n: any) => n.status !== "done"
    );

    return {
      planId,
      nodes: recoverableNodes,
      state,
      recoveredAt: Date.now(),
    };
  }

  async markRecovered(planId: string, nodeId: string) {
    const snapshot = await this.checkpoint.load(planId);
    if (!snapshot) return;

    snapshot.state.nodes[nodeId].status = "running";

    await this.checkpoint.save(planId, snapshot.state);
  }
}
