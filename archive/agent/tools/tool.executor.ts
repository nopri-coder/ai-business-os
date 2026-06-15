import { ToolRegistry } from "./tool.registry";

export class ToolExecutor {
  constructor(private registry: ToolRegistry) {}

  async execute(toolId: string, input: any, context?: any) {
    const tool = this.registry.get(toolId);

    if (!tool) {
      throw new Error(`TOOL_NOT_FOUND: ${toolId}`);
    }

    return await tool.execute(input, context);
  }
}
