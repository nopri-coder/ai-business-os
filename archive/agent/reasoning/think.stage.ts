export class ThinkStage {
  static async run({ llm, context }: any, stream?: any) {
    const prompt = `
You are an AI reasoning engine.

Analyze input and context:

Input: ${context.input}

Memory:
${JSON.stringify(context.memory)}

Return reasoning step-by-step.
`;

    const result = await llm.complete({
      prompt,
      stream,
    });

    return result;
  }
}
