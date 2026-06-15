import { ToolMarketplace } from "./tool.marketplace";
import { SwarmTool } from "./tool.types";

export class ToolRegistry {
  private marketplace = new ToolMarketplace();

  register(tool: SwarmTool) {
    this.marketplace.register(tool);
  }

  get(id: string) {
    return this.marketplace.get(id);
  }

  async execute(id: string, input: any) {
    const tool = this.get(id);

    if (!tool) {
      throw new Error(`Tool not found: ${id}`);
    }

    return tool.execute(input);
  }

  search(query: string) {
    return this.marketplace.search(query);
  }

  list() {
    return this.marketplace.list();
  }
}
