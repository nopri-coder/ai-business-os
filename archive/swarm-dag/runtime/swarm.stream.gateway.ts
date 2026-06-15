import { io } from "../../realtime/ws.server";
import { swarmEventBus } from "./swarm.event.bus";
import { SwarmEvent } from "./swarm.event.types";
import { DagStateStore } from "../state/dag.state.store";

export class SwarmStreamGateway {
  private store = new DagStateStore();

  constructor() {
    /**
     * Listen semua swarm events (global event bus)
     */
    swarmEventBus.on((event) => {
      this.handle(event);
    });
  }

  /**
   * =====================================================
   * EVENT ROUTER (CORE STREAM ENGINE)
   * =====================================================
   */
  private async handle(event: SwarmEvent) {
    try {
      // store event into DAG state (for replay UI)
      await this.persistEvent(event);

      // push realtime ke frontend
      this.push(event);
    } catch (err) {
      console.error("SWARM_STREAM_GATEWAY_ERROR", err);
    }
  }

  /**
   * =====================================================
   * REALTIME PUSH (MULTI TENANT ISOLATION)
   * =====================================================
   */
  private push(event: SwarmEvent) {
    if (!event.businessId) return;

    io?.to(event.businessId).emit("swarm-event", {
      id: event.id,
      type: event.type,
      nodeId: event.nodeId,
      parentNodeId: event.parentNodeId,
      payload: event.payload,
      timestamp: event.timestamp,
      jobId: event.jobId,

      /**
       * tambahan untuk UI DAG
       */
      severity: event.payload?.severity || "info",
      status: event.payload?.status || "running",
    });
  }

  /**
   * =====================================================
   * EVENT PERSISTENCE (DAG REPLAY SYSTEM)
   * =====================================================
   */
  private async persistEvent(event: SwarmEvent) {
    const planId = event.jobId;

    const state = (await this.store.get(planId)) || {
      planId,
      events: [],
      nodes: {},
      edges: [],
      updatedAt: Date.now(),
    };

    state.events.push(event);

    /**
     * BUILD DAG GRAPH STRUCTURE
     */
    if (event.nodeId) {
      state.nodes[event.nodeId] = {
        id: event.nodeId,
        type: event.type,
        status: event.payload?.status || "running",
        updatedAt: event.timestamp,
      };
    }

    if (event.parentNodeId && event.nodeId) {
      state.edges.push({
        from: event.parentNodeId,
        to: event.nodeId,
      });
    }

    state.updatedAt = Date.now();

    await this.store.update(planId, state);
  }

  /**
   * =====================================================
   * MANUAL STREAM API
   * =====================================================
   */
  public emit(event: SwarmEvent) {
    swarmEventBus.emit(event);
  }
}

export const streamGateway = new SwarmStreamGateway();
