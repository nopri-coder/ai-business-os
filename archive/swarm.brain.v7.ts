import { CivilizationEconomyEngine } from "../../economy/civilization.economy.engine";
import { MemoryService } from "../../memory/memory.service";
import { ToolRegistry } from "../tools/tool.registry";

export class SwarmBrainV7 {
  constructor(
    private orchestrator: any,
    private memory: MemoryService,
    private tools: ToolRegistry,
    private llm: any
  ) {}

  /**
   * =====================================
   * 🧠 MAIN SWARM BRAIN LOOP
   * =====================================
   */
  async run(input: {
    businessId: string;
    customerId?: string;
    message: string;
  }, onToken?: (t: string) => void) {

    const { businessId, message } = input;

    /**
     * =====================================
     * 1. ECONOMY GATE
     * =====================================
     */
    const economy = new CivilizationEconomyEngine();

    const decision = economy.evaluate({
      businessId,
      task: message,
      tokensEstimated: message.length,
      toolsUsed: this.tools.list(),
    });

    if (!decision.allowed) {
      return "⚠️ Rejected by Swarm Economy Engine (budget limit)";
    }

    /**
     * =====================================
     * 2. MEMORY INJECTION LAYER
     * =====================================
     */
    const memories = await this.memory.search({
      businessId,
      query: message,
      limit: 5,
    });

    const enrichedPrompt = `
You are a Swarm Agent Brain.

MEMORY CONTEXT:
${memories.map(m => `- ${m.content}`).join("\n")}

USER REQUEST:
${message}
`;

    /**
     * =====================================
     * 3. PLANNING PHASE (LLM)
     * =====================================
     */
    const plan = await this.llm.generatePlan({
      prompt: enrichedPrompt,
      model: "gpt-4o-mini",
    });

    /**
     * =====================================
     * 4. AGENT AUCTION SYSTEM
     * =====================================
     */
    const agents = await this.orchestrator.getAvailableAgents();

    const selectedAgents = this.selectBestAgents(
      agents,
      plan
    );

    /**
     * =====================================
     * 5. TOOL MARKETPLACE SELECTION
     * =====================================
     */
    const tools = this.tools.marketplace.select({
      task: plan,
      budget: decision.budget,
    });

    /**
     * =====================================
     * 6. EXECUTION SWARM
     * =====================================
     */
    let finalResult = "";

    for (const agent of selectedAgents) {
      const result = await agent.execute({
        plan,
        tools,
        memory: memories,
      }, (token: string) => {
        onToken?.(token);
      });

      finalResult += result;
    }

    /**
     * =====================================
     * 7. SELF OPTIMIZATION LOOP
     * =====================================
     */
    await this.memory.store({
      businessId,
      input: message,
      output: finalResult,
      meta: {
        agents: selectedAgents.map(a => a.id),
        toolsUsed: tools.map(t => t.name),
      },
    });

    this.optimize(decision, plan);

    return finalResult;
  }

  /**
   * =====================================
   * AGENT SELECTION LOGIC
   * =====================================
   */
  private selectBestAgents(agents: any[], plan: any) {
    return agents
      .sort((a, b) => b.score - a.score)
      .slice(0, plan.requiredAgents || 2);
  }

  /**
   * =====================================
   * SELF OPTIMIZATION LOOP
   * =====================================
   */
  private optimize(decision: any, plan: any) {
    // future: reinforcement scoring
    console.log("🧠 Swarm optimized", {
      budgetUsed: decision.budget,
      planComplexity: plan?.complexity,
    });
  }
}
