import { ToolRegistry } from "../tools/tool.registry";
import { MemoryService } from "../memory/memory.service";
import { AIRouter } from "../../ai/router";

type AgentContext = {
  businessId: string;
  customerId?: string;
  message: string;
};

export class MultiAgentOrchestrator {
  constructor(
    private tools: ToolRegistry,
    private memory: MemoryService,
    private llm: AIRouter
  ) {}

  // =========================
  // MAIN ENTRY
  // =========================
  async run(ctx: AgentContext, stream: (t: string) => void) {
    // 1. LOAD MEMORY
    const memoryContext = await this.memory.fetch(
      ctx.businessId,
      ctx.customerId
    );

    // 2. PLANNING PHASE
    const plan = await this.planner(ctx, memoryContext);

    // 3. EXECUTION PHASE
    const executionResult = await this.executor(plan, ctx);

    // 4. CRITIC PHASE
    const validated = await this.critic(executionResult);

    // 5. STREAM FINAL OUTPUT
    await this.stream(validated, stream);

    return validated;
  }

  // =========================
  // PLANNER AGENT
  // =========================
  private async planner(ctx: AgentContext, memory: any) {
    const prompt = `
You are a Planner Agent.

Break this into steps:

USER: ${ctx.message}

MEMORY:
${JSON.stringify(memory)}

Return JSON:
{
  "steps": [
    { "type": "tool | reasoning | response", "content": "" }
  ]
}
`;

    const res = await this.llm.route("gemini", prompt, {
      model: "gemini-2.5-flash",
    });

    try {
      return JSON.parse(res);
    } catch {
      return {
        steps: [
          { type: "response", content: res },
        ],
      };
    }
  }

  // =========================
  // EXECUTOR AGENT
  // =========================
  private async executor(plan: any, ctx: AgentContext) {
    const results: any[] = [];

    for (const step of plan.steps) {
      if (step.type === "tool") {
        const tool = this.tools.get(step.tool || "unknown");

        if (!tool) continue;

        const result = await tool.execute({
          businessId: ctx.businessId,
          input: step.content,
        });

        results.push({
          step,
          result,
        });

        continue;
      }

      if (step.type === "reasoning") {
        const res = await this.llm.route(
          "gemini",
          step.content,
          { model: "gemini-2.5-flash" }
        );

        results.push({
          step,
          result: res,
        });

        continue;
      }

      results.push(step);
    }

    return results;
  }

  // =========================
  // CRITIC AGENT (SAFETY + QUALITY)
  // =========================
  private async critic(executionResult: any[]) {
    const prompt = `
You are a Critic Agent.

Validate output:

${JSON.stringify(executionResult)}

Rules:
- no hallucination
- no missing tool results
- ensure consistency

Return final clean answer.
`;

    const res = await this.llm.route("gemini", prompt, {
      model: "gemini-2.5-flash",
    });

    return res;
  }

  // =========================
  // STREAMING OUTPUT
  // =========================
  private async stream(text: string, stream: (t: string) => void) {
    const tokens = text.split(" ");

    for (const t of tokens) {
      stream(t + " ");
      await new Promise((r) => setTimeout(r, 10));
    }
  }
}
