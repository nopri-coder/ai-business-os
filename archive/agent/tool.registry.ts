export type ToolHandler = (args: any, ctx: any) => Promise<any>;

export class ToolRegistry {
  private tools = new Map<string, ToolHandler>();

  register(name: string, handler: ToolHandler) {
    this.tools.set(name, handler);
  }

  get(name: string) {
    return this.tools.get(name);
  }

  async execute(name: string, args: any, ctx: any) {
    const tool = this.tools.get(name);
    if (!tool) throw new Error(`TOOL_NOT_FOUND: ${name}`);

    return await tool(args, ctx);
  }
}
