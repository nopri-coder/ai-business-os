import { aiQueue } from "../queue/ai.queue";
import { db } from "../config/database";
import crypto from "crypto";

export class AIService {
async generate({
businessId,
prompt,
traceId,
}: {
businessId: string;
prompt: string;
traceId?: string;
}) {
const finalTraceId =
traceId || crypto.randomUUID();

const jobRecord = await db.query(
  `
  INSERT INTO ai_jobs (
    business_id,
    provider,
    prompt,
    status
  )
  VALUES (
    $1,
    'openai',
    $2,
    'queued'
  )
  RETURNING id
  `,
  [businessId, prompt]
);

const dbJobId =
  jobRecord.rows[0].id;

const queueJob = await aiQueue.add(
  "ai-task",
  {
    dbJobId,
    businessId,
    prompt,
    traceId: finalTraceId,
  },
  {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: true,
  }
);

return {
  queueJob,
  dbJobId,
};

}
}
