import { SwarmPlanner } from "./swarm.planner";
import { SwarmExecutor } from "./swarm.executor";
import { SwarmCritic } from "./swarm.critic";
import { VectorMemoryService } from "../memory/vector.memory.service";

export class SwarmOrchestrator {
  constructor(
    private llm: any,
    private tools: any
  ) {}

  private memory = new VectorMemoryService();
  private planner = new SwarmPlanner(this.llm);
  private executor = new SwarmExecutor(this.tools);
  private critic = new SwarmCritic(this.llm);

  async run(input: any, stream: (t: string) => void) {
    // 1. VECTOR MEMORY FETCH (stub embedding)
    const memory = await this.memory.search(
      input.businessId,
      []
    );

    // 2. PLANNING SWARM
    const plan = await this.planner.plan(
      input.message,
      memory,
      this.tools.list()
    );

    // 3. EXECUTION SWARM
    const execution = await this.executor.execute(
      plan,
      input
    );

    // 4. CRITIC SWARM
    const validated = await this.critic.validate(execution);

    const final = validated.final || JSON.stringify(validated);

    // 5. STREAM OUTPUT
    for (const token of final.split(" ")) {
      stream(token + " ");
      await new Promise((r) => setTimeout(r, 10));
    }

    return final;
  }
}
