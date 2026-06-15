import { Queue, Worker, Job } from "bullmq";
import { redis } from "../../config/redis";

import { DagStateStore } from "../state/dag.state.store";
import { DagCheckpoint } from "../state/dag.checkpoint";
import { DagRecoveryEngine } from "../state/dag.recovery.engine";

type NodeStatus = "pending" | "running" | "completed" | "failed";

export class SwarmExecutionEngineV11Distributed {
  private queue: Queue;

  private store: DagStateStore;
  private checkpoint: DagCheckpoint;
  private recovery: DagRecoveryEngine;

  private worker?: Worker;

  constructor(private runner: any) {
    this.queue = new Queue("swarm-dag", {
      connection: redis as any,
    });

    this.store = new DagStateStore();
    this.checkpoint = new DagCheckpoint(this.store);
    this.recovery = new DagRecoveryEngine(this.store);
  }

  /**
   * =====================================================
   * MAIN EXECUTION ENTRY (RESUMABLE DAG ENGINE)
   * =====================================================
   */
  async execute(plan: any) {
    const planId = plan.planId;
    const nodes = plan.nodes as any[];

    /**
     * =====================================================
     * 1. CRASH RECOVERY PHASE
     * =====================================================
     * Ambil node yang belum completed dari state Redis
     */
    const pendingNodes = await this.recovery.recover(planId, nodes);

    /**
     * =====================================================
     * 2. DISPATCH READY NODE FUNCTION
     * =====================================================
     */
    const dispatchNode = async (node: any) => {
      await this.store.setNodeStatus(planId, node.id, "running");

      await this.queue.add("node-exec", {
        planId,
        node,
      });
    };

    /**
     * =====================================================
     * 3. WORKER (DISTRIBUTED EXECUTION LAYER)
     * =====================================================
     */
    this.worker = new Worker(
      "swarm-dag",
      async (job: Job) => {
        const { planId, node } = job.data;

        try {
          /**
           * MARK RUNNING (ATOMIC STATE)
           */
          await this.checkpoint.markRunning(planId, node.id);

          /**
           * EXECUTE NODE
           */
          const result = await this.runner.run(node);

          /**
           * SAVE CHECKPOINT RESULT
           */
          await this.checkpoint.checkpointNode(planId, node.id, result);

          await this.store.setNodeStatus(planId, node.id, "completed");
          await this.store.setNodeResult(planId, node.id, result);

          /**
           * TRIGGER NEXT READY NODES
           * (DAG dependency resolution happens in recovery engine)
           */
          const nextReadyNodes = await this.recovery.getReadyNodes(planId, nodes);

          for (const next of nextReadyNodes) {
            await dispatchNode(next);
          }

          return result;
        } catch (err) {
          await this.store.setNodeStatus(planId, node.id, "failed");
          throw err;
        }
      },
      {
        connection: redis as any,
        concurrency: 10,
      }
    );

    /**
     * =====================================================
     * 4. INITIAL EXECUTION START
     * =====================================================
     */
    for (const node of pendingNodes) {
      await dispatchNode(node);
    }

    /**
     * =====================================================
     * 5. WAIT FOR COMPLETION (STATE DRIVEN)
     * =====================================================
     */
    return new Promise((resolve, reject) => {
      const interval = setInterval(async () => {
        try {
          const status = await this.store.getNodeStatus(planId);

          const allDone = Object.values(status).every(
            (s) => s === "completed"
          );

          if (allDone) {
            clearInterval(interval);

            const results = await this.store.getNodeResults(planId);

            resolve({
              planId,
              results,
              status: "completed",
            });
          }
        } catch (err) {
          clearInterval(interval);
          reject(err);
        }
      }, 300);
    });
  }

  /**
   * =====================================================
   * SHUTDOWN HANDLER (IMPORTANT FOR PRODUCTION)
   * =====================================================
   */
  async shutdown() {
    await this.worker?.close();
    await this.queue.close();
  }
}