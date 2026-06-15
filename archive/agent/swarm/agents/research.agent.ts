export class ResearchAgent {
  async *run(task: any, ctx: any) {
    const memory = await ctx.memory.search(
      task.businessId,
      task.message
    );

    const prompt = `
You are a Research Agent.

Use memory + reasoning.

USER TASK:
${task.message}

MEMORY:
${JSON.stringify(memory)}

Generate relevant context.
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
