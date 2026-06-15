import { PromptGuard } from "./prompt.guard";

export class PromptFirewall {

  private guard = new PromptGuard();

  enforce(userMessage: string) {

    // ==========================
    // STEP 1: SANITIZE INPUT
    // ==========================
    const clean = this.guard.sanitize(userMessage);

    // ==========================
    // STEP 2: RISK SCORING
    // ==========================
    const riskScore = this.guard.scoreRisk(clean);

    // ==========================
    // STEP 3: BLOCKING RULES
    // ==========================
    if (this.guard.isMalicious(clean)) {
      throw new Error("🚨 Prompt blocked: malicious pattern detected");
    }

    if (riskScore > 80) {
      throw new Error("🚨 Prompt blocked: high risk injection detected");
    }

    return {
      safe: true,
      input: clean,
      riskScore,
    };
  }
}
