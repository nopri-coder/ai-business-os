import { ToolRegistry } from "./tool.registry";

export function registerBuiltInTools(registry: ToolRegistry) {
  /**
   * =====================================
   * BASIC TOOL: calculator
   * =====================================
   */
  registry.register({
    id: "tool_calculator",
    name: "Calculator",
    description: "Basic arithmetic tool",
    version: "1.0.0",

    tags: ["math", "utility"],

    async execute(input) {
      const { expression } = input;

      return eval(expression);
    },
  });

  /**
   * =====================================
   * BASIC TOOL: echo
   * =====================================
   */
  registry.register({
    id: "tool_echo",
    name: "Echo Tool",
    description: "Returns input text",
    version: "1.0.0",

    tags: ["debug", "utility"],

    async execute(input) {
      return input;
    },
  });
}
