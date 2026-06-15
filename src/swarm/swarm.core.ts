import { randomUUID } from "crypto";
import { EventEmitter } from "events";

/**
 * =========================
 * SWARM CORE V7
 * DIGITAL CIVILIZATION ENGINE BASE
 * =========================
 */

export type SwarmTask = {
  id?: string;
  businessId: string;
  input: string;
  context?: any;
};

export type SwarmNode = {
  id: string;
  role: "planner" | "worker" | "tool" | "memory" | "synth";
  run: (task: any, ctx: SwarmContext) => Promise<any>;
};

export type SwarmContext = {
  traceId: string;
  memory: any[];
  emit: (event: string, data: any) => void;
};

export class SwarmCore extends EventEmitter {
  private nodes: Map<string, SwarmNode> = new Map();

  /**
   * REGISTER NODE
   */
  register(node: SwarmNode) {
    this.nodes.set(node.id, node);
  }

  /**
   * MAIN EXECUTION PIPELINE
   */
  async execute(task: SwarmTask) {
    const traceId = randomUUID();

    const ctx: SwarmContext = {
      traceId,
      memory: [],
      emit: (event, data) => {
        this.emit(event, data);
      },
    };

    this.emit("swarm:start", {
      traceId,
      task,
    });

    /**
     * 1. PLANNER PHASE
     */
    const planner = this.getByRole("planner");
    const plan = await planner?.run(task, ctx);

    this.emit("swarm:plan", plan);

    /**
     * 2. EXECUTE WORKERS (PARALLEL)
     */
    const workers = this.getAllByRole("worker");

    const workerResults = await Promise.all(
      workers.map((w) =>
        w.run(
          {
            task,
            plan,
          },
          ctx
        )
      )
    );

    this.emit("swarm:workers_done", workerResults);

    /**
     * 3. TOOL EXECUTION LAYER
     */
    const tools = this.getAllByRole("tool");

    const toolResults = [];

    for (const t of tools) {
      const res = await t.run(
        {
          task,
          workerResults,
        },
        ctx
      );

      toolResults.push(res);
    }

    this.emit("swarm:tools_done", toolResults);

    /**
     * 4. MEMORY WRITE
     */
    const memory = this.getByRole("memory");
    const memResult = await memory?.run(
      {
        task,
        workerResults,
        toolResults,
      },
      ctx
    );

    ctx.memory.push(memResult);

    /**
     * 5. FINAL SYNTHESIS
     */
    const synth = this.getByRole("synth");

    const final = await synth?.run(
      {
        task,
        workerResults,
        toolResults,
        memory: ctx.memory,
      },
      ctx
    );

    this.emit("swarm:done", final);

    return final;
  }

  /**
   * HELPERS
   */
  private getByRole(role: SwarmNode["role"]) {
    return Array.from(this.nodes.values()).find(
      (n) => n.role === role
    );
  }

  private getAllByRole(role: SwarmNode["role"]) {
    return Array.from(this.nodes.values()).filter(
      (n) => n.role === role
    );
  }
}
