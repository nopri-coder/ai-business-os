export class SwarmExecutor {
  constructor(private toolMarket: any) {}

  async execute(plan: any, ctx: any) {
    const results = [];

    for (const step of plan.steps) {
      if (step.type === "tool") {
        const result = await this.toolMarket.execute(
          step.tool,
          step.input
        );

        results.push({ step, result });
        continue;
      }

      results.push(step);
    }

    return results;
  }
}
