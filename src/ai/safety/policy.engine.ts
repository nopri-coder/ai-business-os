export type SafetyResult = {
  allowed: boolean;
  reason?: string;
  sanitized?: string;
};

export class PolicyEngine {

  private bannedWords = [
    "hack",
    "exploit",
    "steal",
    "inject",
    "bypass"
  ];

  evaluate(text: string): SafetyResult {

    const lower = text.toLowerCase();

    for (const word of this.bannedWords) {
      if (lower.includes(word)) {
        return {
          allowed: false,
          reason: `Blocked due to policy violation: ${word}`
        };
      }
    }

    return {
      allowed: true
    };
  }
}
