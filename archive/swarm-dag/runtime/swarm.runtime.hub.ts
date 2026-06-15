import { EventEmitter } from "events";
import { SwarmEvent } from "./swarm.event.types";

export class SwarmRuntimeHub extends EventEmitter {
  emitEvent(event: SwarmEvent) {
    this.emit(event.type, event);
  }

  subscribe(handler: (event: SwarmEvent) => void) {
    this.on("task:start", handler);
    this.on("task:complete", handler);
    this.on("task:error", handler);
    this.on("token", handler);
    this.on("dag:status", handler);
  }
}
