export class PlanStage {
  static async run({ llm, thought, tools }: any) {
    const prompt = `
Convert this reasoning into execution plan (DAG JSON):

Thought:
${thought}

Available tools:
${tools.list()}
`;

    const plan = await llm.json({
      prompt,
    });

    return plan;
  }
}
