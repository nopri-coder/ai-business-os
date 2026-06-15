import { ToolRegistry } from "./tools/tool.registry";
import { MemoryService } from "./memory/memory.service";
import { createPlan } from "./planner";

export class AgentCore {
  constructor(
    private tools: ToolRegistry,
    private memory: MemoryService
  ) {}

  async run(input: {
    businessId: string;
    customerId?: string;
    message: string;
  }) {
    const { businessId, customerId, message } = input;

    // =========================
    // 1. LOAD MEMORY
    // =========================
    const memory = await this.memory.getContext(
      businessId,
      customerId
    );

    // =========================
    // 2. CREATE PLAN
    // =========================
    const plan = await createPlan(message, this.tools.list());

    let finalOutput = "";

    // =========================
    // 3. EXECUTE WORKFLOW
    // =========================
    for (const step of plan.steps) {

      if (step.type === "memory.get") {
        continue;
      }

      if (step.type === "memory.save") {
        await this.memory.save(
          businessId,
          customerId,
          finalOutput
        );
      }

      if (step.type === "llm.generate") {
        finalOutput += `AI: ${message}`;
      }
    }

    return finalOutput;
  }
}
