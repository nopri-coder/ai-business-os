export class PlannerAgent {
  async *run(task: any, ctx: any) {
    const prompt = `
You are a Planner Agent.
Break this task into structured steps:

TASK:
${task.message}

Return step-by-step execution plan.
`;

    const res = await ctx.llm.routeLLM(prompt, {
      provider: "gemini",
      model: "gemini-2.5-flash",
    });

    const output = res.choices?.[0]?.message?.content || "";

    for (const token of output.split(" ")) {
      yield token + " ";
    }
  }
}
