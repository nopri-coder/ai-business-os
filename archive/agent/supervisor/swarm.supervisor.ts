import { Planner } from "./planner";
import { Decomposer } from "./decomposer";
import { AgentSelector } from "./agent.selector";
import { ExecutionGraphBuilder } from "./execution.graph";
import { SwarmContext, SwarmPlan } from "./swarm.types";

export class SwarmSupervisorV1 {
  private planner = new Planner();
  private decomposer = new Decomposer();
  private selector = new AgentSelector();
  private graphBuilder = new ExecutionGraphBuilder();

  async run(context: SwarmContext): Promise<SwarmPlan> {
    // 1. CREATE BASE PLAN
    const plan = this.planner.buildPlan(context);

    // 2. DECOMPOSE TASKS
    const tasks = this.decomposer.decompose(context.message);

    // 3. ASSIGN AGENTS
    const enrichedTasks = tasks.map((task) => ({
      ...task,
      agent: this.selector.selectAgent(task),
    }));

    // 4. BUILD EXECUTION GRAPH
    const graph = this.graphBuilder.build(enrichedTasks);

    // 5. FINAL SWARM PLAN
    return {
      goal: plan.goal,
      reasoning: plan.reasoning,
      tasks: enrichedTasks,
      // @ts-ignore (V1 optional field)
      graph,
    };
  }
}
