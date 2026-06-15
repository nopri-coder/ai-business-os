export class ReflectStage {
  static async run({ llm, input, result }: any) {
    const prompt = `
Evaluate this execution:

Input: ${input.message}

Result: ${result}

Score:
- accuracy
- completeness
- efficiency

Return JSON.
`;

    return llm.json({ prompt });
  }
}
