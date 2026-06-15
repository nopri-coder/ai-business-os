import { SwarmTool } from "./tool.types";
import { LoggerService } from "../../observability/logger.service";

export class ToolMarketplace {
  private tools: Map<string, SwarmTool> = new Map();
  private logger = new LoggerService();

  /**
   * =====================================
   * REGISTER TOOL (internal or external)
   * =====================================
   */
  register(tool: SwarmTool) {
    this.tools.set(tool.id, tool);

    this.logger.log("TOOL_REGISTERED", {
      id: tool.id,
      name: tool.name,
      version: tool.version,
    });
  }

  /**
   * =====================================
   * GET TOOL BY ID
   * =====================================
   */
  get(toolId: string) {
    return this.tools.get(toolId);
  }

  /**
   * =====================================
   * SEARCH TOOLS (semantic / tag-based)
   * =====================================
   */
  search(query: string): SwarmTool[] {
    const q = query.toLowerCase();

    return Array.from(this.tools.values()).filter((tool) => {
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.tags?.some((t) => t.includes(q))
      );
    });
  }

  /**
   * =====================================
   * LIST ALL TOOLS
   * =====================================
   */
  list() {
    return Array.from(this.tools.values());
  }
}
