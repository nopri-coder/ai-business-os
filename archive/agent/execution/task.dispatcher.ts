import { Queue } from "bullmq";
import { redis } from "../../config/redis";
import { ExecutionTask } from "./execution.types";

export class TaskDispatcher {
  private queues: Record<string, Queue>;

  constructor() {
    this.queues = {
      "memory-agent": new Queue("memory-agent", { connection: redis }),
      "tool-agent": new Queue("tool-agent", { connection: redis }),
      "llm-agent": new Queue("llm-agent", { connection: redis }),
      "reason-agent": new Queue("reason-agent", { connection: redis }),
    };
  }

  async dispatch(task: ExecutionTask, context: any) {
    const queue = this.queues[task.agent];

    await queue.add("execute-task", {
      taskId: task.id,
      agent: task.agent,
      input: task.input,
      context,
    });
  }
}
