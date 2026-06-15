import { SwarmContext, SwarmPlan } from "./swarm.types";

export class Planner {
  createGoal(context: SwarmContext): string {
    return `Solve user request: ${context.message}`;
  }

  generateReasoning(message: string): string[] {
    return [
      "Analyze user intent",
      "Break task into subtasks",
      "Assign appropriate agents",
      "Optimize execution path",
    ];
  }

  buildPlan(context: SwarmContext): SwarmPlan {
    return {
      goal: this.createGoal(context),
      tasks: [],
      reasoning: this.generateReasoning(context.message),
    };
  }
}
