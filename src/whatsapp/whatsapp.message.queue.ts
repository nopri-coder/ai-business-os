import { Queue } from "bullmq";
import { redis } from "../config/redis";

export const whatsappQueue = new Queue("whatsapp-ingestion", {
  connection: redis as any,
});

export async function enqueueMessage(msg: any) {
  return whatsappQueue.add("incoming-message", msg, {
    attempts: 5,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    removeOnComplete: true,
  });
}
