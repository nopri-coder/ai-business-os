import { SwarmTask } from "./swarm.types";

export class ExecutionGraphBuilder {
  build(tasks: SwarmTask[]) {
    return {
      nodes: tasks.map((t) => ({
        id: t.id,
        type: t.type,
        input: t.input,
        dependsOn: t.dependencies || [],
      })),
    };
  }
}
