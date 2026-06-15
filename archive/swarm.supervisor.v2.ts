import { randomUUID } from "crypto";
import { VectorMemoryLayer } from "../memory/vector.memory";
import { ToolMarketplace } from "../tools/tool.marketplace";
import { SwarmRouter } from "../core/swarm.router";

export class SwarmSupervisorV2 {
  constructor(
    private memory: VectorMemoryLayer,
    private tools: ToolMarketplace,
    private router: SwarmRouter
  ) {}

  /**
   * =========================================
   * MAIN DAG PLANNING ENGINE
   * =========================================
   */
  async execute(input: {
    businessId: string;
    customerId?: string;
    message: string;
    traceId: string;
  }) {
    const { businessId, message } = input;

    /**
     * 1. INTENT ANALYSIS
     */
    const intent = await this.analyzeIntent(message);

    /**
     * 2. MEMORY CONTEXT FETCH
     */
    const memory = await this.memory.search({
      businessId,
      query: message,
    });

    /**
     * 3. TASK DECOMPOSITION → DAG
     */
    const tasks = this.buildDag(intent, memory);

    /**
     * 4. TOOL SELECTION
     */
    const enrichedTasks = this.selectTools(tasks);

    /**
     * 5. COST ESTIMATION
     */
    const estimatedCost = this.estimateCost(enrichedTasks);

    /**
     * 6. PLAN OUTPUT
     */
    return {
      planId: randomUUID(),
      businessId,
      tasks: enrichedTasks,
      estimatedCost,
    };
  }

  /**
   * =========================================
   * INTENT ANALYZER (simple but extensible)
   * =========================================
   */
  private async analyzeIntent(message: string) {
    const lower = message.toLowerCase();

    if (lower.includes("email")) return "communication";
    if (lower.includes("analyze")) return "analysis";
    if (lower.includes("remember")) return "memory_query";

    return "general";
  }

  /**
   * =========================================
   * DAG BUILDER (CORE BRAIN LOGIC)
   * =========================================
   */
  private buildDag(intent: string, memory: any[]) {
    const baseId = randomUUID();

    /**
     * SIMPLE DAG TEMPLATE SYSTEM
     */
    switch (intent) {
      case "memory_query":
        return [
          {
            id: baseId + "-mem",
            type: "memory",
            input: memory,
          },
        ];

      case "analysis":
        return [
          {
            id: baseId + "-mem",
            type: "memory",
            input: memory,
          },
          {
            id: baseId + "-llm",
            type: "llm",
            input: "analyze",
            dependsOn: [baseId + "-mem"],
          },
          {
            id: baseId + "-tool",
            type: "tool",
            input: "insights",
            dependsOn: [baseId + "-llm"],
          },
        ];

      default:
        return [
          {
            id: baseId + "-llm",
            type: "llm",
            input: "generate",
          },
        ];
    }
  }

  /**
   * =========================================
   * TOOL SELECTOR (MARKETPLACE AWARE)
   * =========================================
   */
  private selectTools(tasks: any[]) {
    return tasks.map((task) => {
      const tool = this.tools.findBest(task.type);

      return {
        ...task,
        tool: tool?.name || "default",
        cost: tool?.cost || 1,
      };
    });
  }

  /**
   * =========================================
   * COST ENGINE (ECONOMY AWARE)
   * =========================================
   */
  private estimateCost(tasks: any[]) {
    return tasks.reduce((sum, t) => sum + (t.cost || 1), 0);
  }
}
