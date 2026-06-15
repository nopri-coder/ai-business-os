export class ToolAgent {
  async *run(task: any, ctx: any) {
    const tools = ctx.tools.list();

    const prompt = `
You are a Tool Execution Agent.

Available tools:
${JSON.stringify(tools)}

TASK:
${task.message}

Decide which tools to use and how.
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
