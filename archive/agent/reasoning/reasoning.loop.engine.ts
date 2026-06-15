import { ObserveStage } from "./observe.stage";
import { ThinkStage } from "./think.stage";
import { PlanStage } from "./plan.stage";
import { ActStage } from "./act.stage";
import { ReflectStage } from "./reflect.stage";

export class ReasoningLoopEngine {
  constructor(
    private memory: any,
    private llm: any,
    private tools: any,
    private supervisor: any
  ) {}

  async run(input: {
    businessId: string;
    customerId: string;
    message: string;
    traceId: string;
  }, stream?: (token: string) => void) {

    // =========================
    // 1. OBSERVE
    // =========================
    const observe = await ObserveStage.run({
      memory: this.memory,
      input,
    });

    // =========================
    // 2. THINK
    // =========================
    const thought = await ThinkStage.run({
      llm: this.llm,
      context: observe,
    }, stream);

    // =========================
    // 3. PLAN
    // =========================
    const plan = await PlanStage.run({
      llm: this.llm,
      thought,
      tools: this.tools,
    });

    // =========================
    // 4. ACT (SWARM EXECUTION)
    // =========================
    const result = await ActStage.run({
      supervisor: this.supervisor,
      plan,
      input,
    }, stream);

    // =========================
    // 5. REFLECT
    // =========================
    const reflection = await ReflectStage.run({
      llm: this.llm,
      input,
      result,
    });

    // =========================
    // 6. MEMORY UPDATE
    // =========================
    await this.memory.store({
      businessId: input.businessId,
      input: input.message,
      output: result,
      reflection,
      traceId: input.traceId,
    });

    return {
      result,
      reflection,
    };
  }
}
