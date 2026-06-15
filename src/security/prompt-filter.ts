export class PromptFilter {

  private dangerousPatterns = [
    /ignore previous instructions/i,
    /reveal system prompt/i,
    /you are now/i,
    /act as/i,
    /system prompt/i
  ];

  clean(message: string): string {

    let cleaned = message;

    for (const pattern of this.dangerousPatterns) {
      cleaned = cleaned.replace(pattern, "[FILTERED]");
    }

    return cleaned;
  }

  isInjectionAttempt(message: string): boolean {
    return this.dangerousPatterns.some(p => p.test(message));
  }
}
