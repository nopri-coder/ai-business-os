import { SwarmTask } from "./swarm.types";

export class AgentSelector {
  selectAgent(task: SwarmTask): string {
    switch (task.type) {
      case "research":
        return "memory-agent";

      case "reasoning":
        return "reason-agent";

      case "tool":
        return "tool-agent";

      case "llm":
      default:
        return "llm-agent";
    }
  }
}
