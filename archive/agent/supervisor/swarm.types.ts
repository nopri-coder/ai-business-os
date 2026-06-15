export type SwarmTask = {
  id: string;
  type: "research" | "reasoning" | "tool" | "memory" | "llm";
  input: string;
  dependencies?: string[];
  priority?: number;
};

export type SwarmPlan = {
  goal: string;
  tasks: SwarmTask[];
  reasoning: string[];
  estimatedCost?: number;
};

export type SwarmContext = {
  businessId: string;
  message: string;
  memory?: any[];
};
