import { Queue, Worker, Job } from "bullmq";
import { redis } from "../../config/redis";

import { DagStateStore } from "./dag.state.store";
import { DagRecoveryEngine } from "./dag.recovery.engine";
import { DagAnalyticsStore } from "./dag.analytics.store";

export class DagExecutionEngine {
private queue: Queue;
private worker: Worker;

private executionLock = new Set<string>();

constructor(
private stateStore: DagStateStore,
private recovery: DagRecoveryEngine,
private analytics: DagAnalyticsStore,
private nodeRunner: any,
private eventBus?: any
) {
this.queue = new Queue("dag-execution", {
connection: redis as any,
});

this.worker = new Worker(
  "dag-execution",
  async (job: Job) => this.process(job),
  {
    connection: redis as any,
    concurrency: 50,
    lockDuration: 60000,
  }
);

this.worker.on("failed", async (job, err) => {
  if (!job) return;

  const { planId, node } = job.data;

  await this.recovery.markRecovered(
    planId,
    node.id
  );

  this.emit("node:recovered", {
    planId,
    nodeId: node.id,
    error: String(err),
  });
});

}

async execute(plan: any) {
const planId = plan.planId;

let state =
  await this.stateStore.get(planId);

if (!state) {
  state =
    await this.stateStore.create(
      planId,
      {
        planId,
        nodes: this.normalizeNodes(
          plan.nodes
        ),
        edges: plan.edges || [],
        status: "running",
        createdAt: Date.now(),
        version: 1,
      }
    );
}

const recoverable =
  await this.recovery.findRecoverable(
    planId
  );

if (recoverable) {
  this.emit("dag:recovered", {
    planId,
    count:
      recoverable.nodes.length,
  });
}

await this.dispatchReadyNodes(
  planId
);

return this.waitForCompletion(
  planId
);

}

private async dispatchReadyNodes(
planId: string
) {
const state =
await this.stateStore.get(planId);

if (!state) return;

const readyNodes =
  this.getReadyNodes(state);

for (const node of readyNodes) {
  const lockKey =
    `${planId}:${node.id}`;

  if (
    this.executionLock.has(
      lockKey
    )
  ) {
    continue;
  }

  this.executionLock.add(
    lockKey
  );

  await this.queue.add(
    "node-exec",
    {
      planId,
      node,
    },
    {
      attempts: 5,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
    }
  );

  this.emit("node:queued", {
    planId,
    nodeId: node.id,
  });
}

}

private async process(job: Job) {
const { planId, node } = job.data;

const lockKey =
  `${planId}:${node.id}`;

try {
  await this.updateNode(
    planId,
    node.id,
    {
      status: "running",
      startedAt: Date.now(),
    }
  );

  this.emit("node:running", {
    planId,
    nodeId: node.id,
  });

  const start = Date.now();

  const result =
    await this.nodeRunner.run(
      node
    );

  const duration =
    Date.now() - start;

  await this.updateNode(
    planId,
    node.id,
    {
      status: "done",
      result,
      duration,
      finishedAt: Date.now(),
    }
  );

  await this.analytics.record({
    planId,
    nodeId: node.id,
    duration,
    failed: false,
  });

  this.emit("node:done", {
    planId,
    nodeId: node.id,
    result,
  });

  this.executionLock.delete(
    lockKey
  );

  await this.dispatchReadyNodes(
    planId
  );

  return result;
} catch (err) {
  await this.updateNode(
    planId,
    node.id,
    {
      status: "failed",
      error: String(err),
      failedAt: Date.now(),
    }
  );

  await this.analytics.record({
    planId,
    nodeId: node.id,
    duration: 0,
    failed: true,
  });

  this.emit("node:failed", {
    planId,
    nodeId: node.id,
    error: String(err),
  });

  this.executionLock.delete(
    lockKey
  );

  throw err;
}

}

private getReadyNodes(state: any) {
const nodes = Object.values(
state.nodes
);

return nodes.filter(
  (node: any) => {
    if (
      node.status === "done"
    )
      return false;

    if (
      node.status ===
      "running"
    )
      return false;

    const dependencies =
      state.edges.filter(
        (e: any) =>
          e.to === node.id
      );

    const allDepsDone =
      dependencies.every(
        (dep: any) => {
          const parent =
            state.nodes[
              dep.from
            ];

          return (
            parent?.status ===
            "done"
          );
        }
      );

    return allDepsDone;
  }
);

}

private async updateNode(
planId: string,
nodeId: string,
patch: any
) {
const state =
await this.stateStore.get(
planId
);

if (!state) return;

state.nodes[nodeId] = {
  ...state.nodes[nodeId],
  ...patch,
};

state.updatedAt = Date.now();

await this.stateStore.update(
  planId,
  state
);

}

private async waitForCompletion(
planId: string
) {
while (true) {
const state =
await this.stateStore.get(
planId
);

  if (!state) {
    throw new Error(
      "PLAN_NOT_FOUND"
    );
  }

  const completed =
    Object.values(
      state.nodes
    ).every(
      (n: any) =>
        n.status === "done"
    );

  if (completed) {
    this.emit(
      "dag:complete",
      {
        planId,
      }
    );

    return {
      planId,
      state,
    };
  }

  await new Promise(
    (resolve) =>
      setTimeout(
        resolve,
        300
      )
  );
}

}

private normalizeNodes(
nodes: any[]
) {
const map: any = {};

for (const node of nodes) {
  map[node.id] = {
    ...node,
    status:
      node.status ||
      "pending",
    retries: 0,
  };
}

return map;

}

private emit(
type: string,
payload: any
) {
this.eventBus?.emit?.({
type,
payload,
ts: Date.now(),
});
}
}
