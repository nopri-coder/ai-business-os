import { SwarmRuntimeHub } from "./swarm.runtime.hub";

export class SwarmTelemetryCollector {
  constructor(private hub: SwarmRuntimeHub) {}

  taskStart(taskId: string, node: string) {
    this.hub.emitEvent({
      type: "task:start",
      taskId,
      node,
    });
  }

  taskComplete(taskId: string, output: any) {
    this.hub.emitEvent({
      type: "task:complete",
      taskId,
      output,
    });
  }

  token(taskId: string, token: string) {
    this.hub.emitEvent({
      type: "token",
      taskId,
      token,
    });
  }

  dagStatus(planId: string, status: any) {
    this.hub.emitEvent({
      type: "dag:status",
      planId,
      status,
    });
  }
}
