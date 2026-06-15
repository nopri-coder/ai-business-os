export class DeveloperAgent {
  async *run(task: any, ctx: any) {
    const prompt = `
You are a Developer Agent.

Solve the task with clean logic or code.

TASK:
${task.message}

Return structured solution.
`;

    const res = await ctx.llm.routeLLM(prompt, {
      provider: "gemini",
    });

    const output = res.choices?.[0]?.message?.content || "";

    for (const token of output.split(" ")) {
      yield token + " ";
    }
  }
}
