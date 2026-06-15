import { redis } from "../../config/redis";
import { Worker, Queue } from "bullmq";
import { DagCheckpoint } from "./dag.checkpoint";
import { DagRecoveryEngine } from "./dag.recovery.engine";

export class SwarmExecutionEngine {

  private queue = new Queue("swarm-dag", {
    connection: redis as any,
  });

  private checkpoint = new DagCheckpoint();
  private recovery = new DagRecoveryEngine(this.checkpoint);

  constructor(private runner: any) {}

  async execute(plan: any) {

    await this.checkpoint.save(plan.planId, {
      nodes: plan.nodes,
      edges: plan.edges,
      status: "running",
    });

    const results = new Map();

    const dispatch = async () => {
      const ready = plan.nodes.filter((n: any) =>
        !results.has(n.id)
      );

      for (const node of ready) {
        await this.queue.add("node", {
          planId: plan.planId,
          node,
        });
      }
    };

    new Worker(
      "swarm-dag",
      async (job) => {
        const { node, planId } = job.data;

        const result = await this.runner.run(node);

        results.set(node.id, result);

        await this.checkpoint.save(planId, {
          nodes: Object.fromEntries(results),
        });

        await dispatch();

        return result;
      },
      { connection: redis as any }
    );

    await dispatch();

    return new Promise((resolve) => {
      const interval = setInterval(() => {

        if (results.size === plan.nodes.length) {
          clearInterval(interval);

          resolve({
            planId: plan.planId,
            results: Object.fromEntries(results),
          });
        }

      }, 200);
    });
  }
}
