import { SwarmTask } from "./swarm.types";

export class Decomposer {
  decompose(message: string): SwarmTask[] {
    const tasks: SwarmTask[] = [];

    // SIMPLE RULE-BASED DECOMPOSITION (V1)

    if (message.includes("research")) {
      tasks.push({
        id: "task_research",
        type: "research",
        input: message,
      });
    }

    if (message.includes("analyze")) {
      tasks.push({
        id: "task_reason",
        type: "reasoning",
        input: message,
        dependencies: ["task_research"],
      });
    }

    if (message.includes("tool")) {
      tasks.push({
        id: "task_tool",
        type: "tool",
        input: message,
      });
    }

    // fallback
    if (tasks.length === 0) {
      tasks.push({
        id: "task_llm",
        type: "llm",
        input: message,
      });
    }

    return tasks;
  }
}
