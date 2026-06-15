import { Worker, Job } from "bullmq";

import redis from "../config/redis";
import { db } from "../config/database";

import { randomUUID } from "crypto";

import { SwarmRouter } from "../agent/swarm/swarm.router";
import { SwarmSupervisorV2 } from "../swarm/supervisor/swarm.supervisor.v2";

import { ToolMarketplace } from "../agent/tools/tool.marketplace";

import { VectorMemoryLayer } from "../memory/vector.memory";

import { SwarmRuntimeHub } from "../swarm/runtime/swarm.runtime.hub";
import { SwarmTelemetryCollector } from "../swarm/runtime/swarm.telemetry.collector";

const memory =
  new VectorMemoryLayer();

const tools =
  new ToolMarketplace();

const hub =
  new SwarmRuntimeHub();

const telemetry =
  new SwarmTelemetryCollector(hub);

const router =
  new SwarmRouter(
    memory,
    tools,
    hub
  );

const supervisor =
  new SwarmSupervisorV2(
    memory,
    tools,
    router
  );

declare global {
  var __AI_WORKER_RUNNING__:
    | boolean
    | undefined;
}

if (
  global.__AI_WORKER_RUNNING__
) {
  console.log(
    "⚠️ Worker already running"
  );
} else {
  global.__AI_WORKER_RUNNING__ =
    true;
}

export const aiWorker =
  new Worker(
    "ai-queue",
    async (job: Job) => {
      const {
        businessId,
        customerId,
        message,
      } = job.data;

      const traceId =
        randomUUID();

      let dbJobId:
        | string
        | null = null;

      try {
        const inserted =
          await db.query(
            `
            INSERT INTO ai_jobs
            (
              business_id,
              provider,
              prompt,
              status
            )
            VALUES
            (
              $1,
              'swarm-v7',
              $2,
              'processing'
            )
            RETURNING id
            `,
            [
              businessId,
              message,
            ]
          );

        dbJobId =
          inserted.rows[0].id;

        const response =
          await supervisor.run({
            businessId,
            customerId,
            message,
            traceId,
          });

        await memory.store({
          businessId,
          input: message,
          output: response,
          traceId,
        });

        await db.query(
          `
          UPDATE ai_jobs
          SET
            status='completed',
            response=$1,
            updated_at=NOW()
          WHERE id=$2
          `,
          [
            response,
            dbJobId,
          ]
        );

        telemetry.taskComplete(
          dbJobId,
          response
        );

        return response;
      } catch (err) {
        console.error(err);

        if (dbJobId) {
          await db.query(
            `
            UPDATE ai_jobs
            SET status='failed'
            WHERE id=$1
            `,
            [dbJobId]
          );
        }

        throw err;
      }
    },
    {
      connection:
        redis as any,

      concurrency: 10,
    }
  );

aiWorker.on(
  "ready",
  () => {
    console.log(
      "🧠 SWARM EXECUTION NODE ONLINE"
    );
  }
);

aiWorker.on(
  "failed",
  (
    job,
    err
  ) => {
    console.error(
      "WORKER FAILED",
      {
        jobId: job?.id,
        error:
          err.message,
      }
    );
  }
);
