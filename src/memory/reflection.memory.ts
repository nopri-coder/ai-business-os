import { ReflectionScorer }
from "./reflection.scorer";

export class ReflectionMemory {
  private scorer =
    new ReflectionScorer();

  async create(params: {
    input: string;
    output: string;
  }) {
    const score =
      this.scorer.score(
        params.input,
        params.output
      );

    return {
      score,

      success:
        score >= 0.5,

      lesson:
        score >= 0.5
          ? "successful_pattern"
          : "needs_improvement",

      createdAt:
        new Date().toISOString(),
    };
  }
}