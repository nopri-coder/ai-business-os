import { ContextBuilderService }
from "./context-builder.service";

export class AIContextService {

  private builder =
    new ContextBuilderService();

  async buildPrompt(
    businessId: string,
    customerId: string,
    message: string
  ) {

    const context =
      await this.builder.build(
        businessId,
        customerId,
        message
      );

    return `
You are an AI assistant.

Use customer memories and
conversation history.

${context}
`;

  }
}
