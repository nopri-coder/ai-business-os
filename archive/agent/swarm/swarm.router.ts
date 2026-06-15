import { randomUUID } from "crypto";
import { LoggerService } from "../../observability/logger.service";
import { MemoryService } from "../memory/memory.service";
import { ToolRegistry } from "../tools/tool.registry";
import { AIRouter } from "../../ai/router";

export interface SwarmTask {
  businessId: string;
  customerId?: string;
  message: string;
  context?: any;
}

export interface SwarmAgent {
  name: string;
  role: string;
  description: string;
  score: number;
  run: (task: SwarmTask, ctx: SwarmContext) => AsyncGenerator<string>;
}

export interface SwarmContext {
  traceId: string;
  memory: MemoryService;
  tools: ToolRegistry;
  llm: AIRouter;
  emit: (token: string) => void;
}

export class SwarmRouter {
  private agents: SwarmAgent[] = [];
  private logger = new LoggerService();
  // Tambahkan ini agar bisa menerima callback dari luar
  public onToken?: (token: string) => void;

  constructor(
    private memory: MemoryService,
    private tools: ToolRegistry,
    private llm: AIRouter
  ) {}

  register(agent: SwarmAgent) {
    this.agents.push(agent);
  }

  private selectAgent(task: SwarmTask): SwarmAgent {
    const scored = this.agents.map((a) => {
      let score = a.score;
      if (task.message.includes(a.role)) score += 10;
      if (task.message.length > 200 && a.role === "researcher") score += 5;
      if (task.message.includes("code") && a.role === "developer") score += 15;
      return { a, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0]?.a || this.agents[0];
  }

  async run(task: SwarmTask): Promise<string> {
    const traceId = randomUUID();
    const agent = this.selectAgent(task);

    this.logger.log("SWARM_ROUTER_SELECTED_AGENT", { traceId, agent: agent.name });

    const ctx: SwarmContext = {
      traceId,
      memory: this.memory,
      tools: this.tools,
      llm: this.llm,
      // Hubungkan emit ke callback onToken jika ada
      emit: (token: string) => { if (this.onToken) this.onToken(token); },
    };

    let output = "";
    for await (const token of agent.run(task, ctx)) {
      output += token;
      ctx.emit(token); 
    }
    return output;
  }
  // ... (metode lainnya tetap sama)
}
