import { EventEmitter } from "events";
import { TaskResult } from "./execution.types";

export class ResultTracker extends EventEmitter {
  private results = new Map<string, TaskResult>();

  add(result: TaskResult) {
    this.results.set(result.taskId, result);
    this.emit("task:done", result);
  }

  get(taskId: string) {
    return this.results.get(taskId);
  }

  getAll() {
    return Array.from(this.results.values());
  }
}
