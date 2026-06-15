export class SmartRouterEngine {

  route(prompt: string) {

    const length = prompt.length;

    // simple heuristic v1

    if (length < 50) {
      return "gemini"; // murah, cepat
    }

    if (length < 200) {
      return "openai"; // balance
    }

    return "grok"; // heavy reasoning
  }
}
