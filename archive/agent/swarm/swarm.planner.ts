export class SwarmPlanner {
  constructor(private llm: any) {}

  // =========================
  // MULTI-PLANNER VOTING
  // =========================
  async plan(message: string, memory: any, tools: any[]) {
    const planners = ["planner-1", "planner-2", "planner-3"];

    const results = await Promise.all(
      planners.map(async (p) => {
        return await this.llm.route("gemini", [
          {
            role: "system",
            content: `
You are ${p}.

Create execution plan:

TOOLS AVAILABLE:
${JSON.stringify(tools)}

MEMORY:
${JSON.stringify(memory)}

Return JSON:
{
  "steps": [
    { "type": "tool|reason|final", "tool": "", "input": "" }
  ]
}
            `,
          },
          {
            role: "user",
            content: message,
          },
        ]);
      })
    );

    // =========================
    // SIMPLE CONSENSUS (first valid wins for now)
    // =========================
    for (const r of results) {
      try {
        return JSON.parse(r);
      } catch {}
    }

    return {
      steps: [{ type: "final", content: message }],
    };
  }
}
