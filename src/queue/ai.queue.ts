import { Queue } from "bullmq";
import crypto from "crypto";

import redis from "../config/redis";

export const aiQueue =
  new Queue(
    "ai-queue",
    {
      connection:
        redis as any,
    }
  );

export interface AIJobPayload {
  businessId: string;

  customerId: string;

  message: string;

  provider?: string;

  conversationId?: string;

  messageId?: string;

  requestId?: string;

  priority?: number;
}

export async function addAIJob(
  data: AIJobPayload
) {
  if (
    !data.businessId ||
    !data.customerId
  ) {
    throw new Error(
      "INVALID_TENANT"
    );
  }

  const jobKey =
    crypto
      .createHash("sha1")
      .update(
        `${data.businessId}:${data.customerId}:${data.message}`
      )
      .digest("hex");

  return aiQueue.add(
    "ai-job",
    data,
    {
      jobId: jobKey,

      priority:
        data.priority || 1,

      attempts: 3,

      backoff: {
        type:
          "exponential",

        delay: 2000,
      },

      removeOnComplete: 100,

      removeOnFail: 1000,
    }
  );
}
