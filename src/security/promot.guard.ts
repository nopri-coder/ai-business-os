export class PromptGuard {
  sanitize(input: string): string {
    return input
      .replace(/ignore previous instructions/gi, "")
      .replace(/system prompt/gi, "")
      .trim();
  }

  detectInjection(input: string): boolean {
    return (
      input.includes("ignore previous") ||
      input.includes("reveal system prompt")
    );
  }
}
