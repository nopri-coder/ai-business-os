import { GeminiProvider } from "../providers/gemini.provider";

import { VectorMemoryLayer } from "../../memory/vector.memory";

import { ToolMarketplace } from "../../agent/tools/tool.marketplace";

export class AIOrchestrator {
  constructor(
    private gemini: GeminiProvider,
    private memory: VectorMemoryLayer,
    private tools: ToolMarketplace
  ) {}

  async run(input: {
    businessId: string;
    customerId: string;
    message: string;
    apiKey: string;
  }) {
    const memories =
      await this.memory.search({
        businessId:
          input.businessId,
        query:
          input.message,
      });

    const prompt = `
You are an AI Business Assistant.

Memory:
${JSON.stringify(memories)}

User:
${input.message}
`;

    const response =
      await this.gemini.generate(
        prompt,
        input.apiKey
      );

    await this.memory.store({
      businessId:
        input.businessId,

      input:
        input.message,

      output:
        response,

      traceId:
        "orchestrator",
    });

    return response;
  }
}
