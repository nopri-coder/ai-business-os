import { Queue } from "bullmq";
import { redis } from "../../config/redis";

/**
 * Multi-tier queue system for scale
 */
export class DispatchQueue {

  private high = new Queue("whatsapp-high", {
    connection: redis as any,
  });

  private normal = new Queue("whatsapp-normal", {
    connection: redis as any,
  });

  private bulk = new Queue("whatsapp-bulk", {
    connection: redis as any,
  });

  /**
   * Route message based on tenant priority
   */
  async add(job: {
    businessId: string;
    customerId: string;
    phone: string;
    message: string;
    priority?: "high" | "normal" | "bulk";
  }) {

    const queue =
      job.priority === "high"
        ? this.high
        : job.priority === "bulk"
        ? this.bulk
        : this.normal;

    await queue.add("whatsapp-job", job, {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
      removeOnComplete: true,
    });
  }
}
