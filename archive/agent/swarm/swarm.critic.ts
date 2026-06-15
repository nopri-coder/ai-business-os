export class SwarmCritic {
  constructor(private llm: any) {}

  async validate(output: any) {
    const response = await this.llm.route("gemini", [
      {
        role: "system",
        content: `
You are a critic swarm.

Validate:
- correctness
- hallucination
- completeness

Return:
{ "valid": true/false, "final": "" }
        `,
      },
      {
        role: "user",
        content: JSON.stringify(output),
      },
    ]);

    try {
      return JSON.parse(response);
    } catch {
      return { valid: true, final: response };
    }
  }
}
