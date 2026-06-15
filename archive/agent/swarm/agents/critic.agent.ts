export class CriticAgent {
  async *run(task: any, ctx: any) {
    const prompt = `
You are a Critic Agent.

Evaluate and improve this answer:

TASK:
${task.message}

Return improved final response only.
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
