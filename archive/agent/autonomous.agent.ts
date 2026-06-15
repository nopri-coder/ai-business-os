import { ToolRegistry } from "./tools/tool.registry";

type AgentState = {
  messages: any[];
  memory: any[];
  steps: any[];
  output: string;
};

export class AutonomousAgent {
  constructor(private tools: ToolRegistry) {}

  async run(input: {
    businessId: string;
    customerId?: string;
    message: string;
    llm: any;
    stream: (token: string) => void;
  }) {
    const state: AgentState = {
      messages: [],
      memory: [],
      steps: [],
      output: "",
    };

    // =========================
    // INITIAL PROMPT
    // =========================
    state.messages.push({
      role: "user",
      content: input.message,
    });

    // =========================
    // AUTONOMOUS LOOP (MAX 5 STEPS)
    // =========================
    for (let i = 0; i < 5; i++) {
      const plan = await this.plan(state, input.llm);

      if (plan.type === "final") {
        await this.streamOutput(plan.content, input.stream);
        state.output = plan.content;
        break;
      }

      if (plan.type === "tool_call") {
        const result = await this.tools.execute(plan.tool, {
          businessId: input.businessId,
          customerId: input.customerId,
          input: plan.input,
          memory: state.memory,
        });

        state.memory.push(result);

        state.messages.push({
          role: "tool",
          content: JSON.stringify(result),
        });

        continue;
      }

      if (plan.type === "reason") {
        state.messages.push({
          role: "assistant",
          content: plan.content,
        });
      }
    }

    return state.output;
  }

  // =========================
  // PLANNING STEP
  // =========================
  private async plan(state: AgentState, llm: any) {
    const context = state.messages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const response = await llm.chat({
      messages: [
        {
          role: "system",
          content: `
You are an autonomous agent.

You MUST respond in JSON:

{
  "type": "tool_call | reason | final",
  "tool": string,
  "input": string,
  "content": string
}
          `,
        },
        {
          role: "user",
          content: context,
        },
      ],
    });

    try {
      return JSON.parse(response);
    } catch {
      return {
        type: "final",
        content: response,
      };
    }
  }

  // =========================
  // STREAMING OUTPUT
  // =========================
  private async streamOutput(
    text: string,
    stream: (token: string) => void
  ) {
    const tokens = text.split(" ");

    for (const token of tokens) {
      stream(token + " ");
      await new Promise((r) => setTimeout(r, 20));
    }
  }
}
