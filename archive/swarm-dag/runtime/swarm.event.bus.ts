import { EventEmitter } from "events";
import { SwarmEvent } from "./swarm.event.types";

export class SwarmEventBus {
  private emitter = new EventEmitter();

  emit(event: SwarmEvent) {
    this.emitter.emit("swarm:event", event);
  }

  on(handler: (event: SwarmEvent) => void) {
    this.emitter.on("swarm:event", handler);
  }
}

export const swarmEventBus = new SwarmEventBus();
