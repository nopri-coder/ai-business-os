import { SwarmSupervisorV2 } from "../swarm/supervisor/swarm.supervisor.v2";
import { VectorMemoryLayer } from "../swarm/memory/vector.memory";
import { ToolMarketplace } from "../swarm/tools/tool.marketplace";
import { SwarmRouter } from "../swarm/core/swarm.router";
import { CivilizationEconomyEngine } from "../economy/civilization.economy.engine";

/**
 * ==========================================
 * SWARM BRAIN (V7 COGNITIVE CORE)
 * ==========================================
 */
export class SwarmBrain {
  private supervisor: SwarmSupervisorV2;
  private memory: VectorMemoryLayer;
  private tools: ToolMarketplace;
  private router: SwarmRouter;
  private economy: CivilizationEconomyEngine;

  constructor() {
    this.memory = new VectorMemoryLayer();
    this.tools = new ToolMarketplace();
    this.router = new SwarmRouter(this.tools);
    this.economy = new CivilizationEconomyEngine();

    this.supervisor = new SwarmSupervisorV2(
      this.memory,
      this.tools,
      this.router
    );
  }

  /**
   * ==============================
   * MAIN THINKING LOOP
   * ==============================
   */
  async think(input: {
    businessId: string;
    message: string;
    customerId?: string;
    traceId: string;
  }) {
    /**
     * 1. MEMORY RECALL (REMEMBER)
     */
    const context = await this.memory.search({
      businessId: input.businessId,
      query: input.message,
    });

    /**
     * 2. ECONOMY CHECK (DIGITAL CIVILIZATION RULES)
     */
    const economyDecision = this.economy.evaluate({
      businessId: input.businessId,
      task: input.message,
      tokensEstimated: input.message.length,
      toolsUsed: ["memory", "llm", "tools"],
    });

    if (!economyDecision.allowed) {
      return {
        status: "rejected",
        reason: "economy_limit",
      };
    }

    /**
     * 3. SUPERVISOR THINKING (PLANNING + ROUTING)
     */
    const plan = await this.supervisor.plan({
      message: input.message,
      context,
    });

    /**
     * 4. EXECUTION (SWARM RUN)
     */
    const result = await this.supervisor.execute(
      {
        businessId: input.businessId,
        customerId: input.customerId,
        message: input.message,
        traceId: input.traceId,
        plan,
      }
    );

    /**
     * 5. LEARNING FEEDBACK LOOP
     */
    await this.learn({
      businessId: input.businessId,
      input: input.message,
      output: result,
      plan,
    });

    return result;
  }

  /**
   * ==============================
   * LEARNING ENGINE (V7 CORE)
   * ==============================
   */
  private async learn(data: {
    businessId: string;
    input: string;
    output: string;
    plan: any;
  }) {
    await this.memory.store({
      businessId: data.businessId,
      input: data.input,
      output: data.output,
      metadata: {
        plan: data.plan,
        timestamp: Date.now(),
      },
    });
  }
}
