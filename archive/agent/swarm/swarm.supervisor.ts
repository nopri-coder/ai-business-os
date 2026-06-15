import { SwarmRouter, SwarmTask } from "./swarm.router";
import { LoggerService } from "../../observability/logger.service";

export interface SupervisorContext {
  maxIterations?: number;
  enableBranching?: boolean;
  enableCritic?: boolean;
}

/**
 * =====================================
 * SWARM SUPERVISOR V7
 * Cognitive Orchestration Layer
 * =====================================
 */
export class SwarmSupervisor {
  private logger = new LoggerService();

  constructor(private router: SwarmRouter) {}

  /**
   * =====================================
   * MAIN EXECUTION LOOP
   * =====================================
   */
  async run(task: SwarmTask, config?: SupervisorContext) {
    const maxIterations = config?.maxIterations || 3;
    const enableBranching = config?.enableBranching ?? true;
    const enableCritic = config?.enableCritic ?? true;

    this.logger.log("SUPERVISOR_START", {
      task: task.message,
      maxIterations,
    });

    let bestResult = "";
    let bestScore = -Infinity;

    let candidates: string[] = [task.message];

    for (let i = 0; i < maxIterations; i++) {
      const nextRound: string[] = [];

      this.logger.log("SUPERVISOR_ITERATION", {
        iteration: i + 1,
      });

      /**
       * =====================================
       * PARALLEL SWARM EXECUTION
       * =====================================
       */
      for (const candidate of candidates) {
        const result = await this.router.run({
          ...task,
          message: candidate,
        });

        const score = this.score(result);

        this.logger.log("SUPERVISOR_SCORE", {
          score,
        });

        /**
         * TRACK BEST RESULT
         */
        if (score > bestScore) {
          bestScore = score;
          bestResult = result;
        }

        /**
         * BRANCHING LOGIC
         */
        if (enableBranching && score < 7) {
          nextRound.push(
            this.rewriteCandidate(candidate, result)
          );
        }
      }

      candidates = nextRound;

      if (candidates.length === 0) break;
    }

    /**
     * =====================================
     * FINAL CRITIC PASS (OPTIONAL)
     * =====================================
     */
    if (enableCritic && bestResult) {
      bestResult = await this.criticPass(bestResult);
    }

    return bestResult;
  }

  /**
   * =====================================
   * SIMPLE SCORING ENGINE
   * =====================================
   */
  private score(output: string): number {
    let score = 5;

    if (output.includes("error")) score -= 3;
    if (output.length > 100) score += 2;
    if (output.includes("solution")) score += 2;
    if (output.includes("step")) score += 1;

    return Math.min(10, Math.max(0, score));
  }

  /**
   * =====================================
   * REWRITE STRATEGY (SELF IMPROVEMENT)
   * =====================================
   */
  private rewriteCandidate(input: string, output: string): string {
    return `
Improve this:

ORIGINAL:
${input}

PREVIOUS OUTPUT:
${output}

Return better version.
`;
  }

  /**
   * =====================================
   * CRITIC FINAL PASS
   * =====================================
   */
  private async criticPass(result: string) {
    const res = await this.router.llm.routeLLM(
      `
You are a Critic Agent.

Improve clarity, correctness, and structure:

${result}
      `,
      {
        provider: "gemini",
      }
    );

    return res.choices?.[0]?.message?.content || result;
  }
}
