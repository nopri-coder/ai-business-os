export type SwarmTask = {
  id: string;
  type: "llm" | "tool" | "memory" | "reason";
  input: any;

  dependsOn?: string[]; // DAG dependency
};

export type SwarmPlan = {
  planId: string;
  businessId: string;
  tasks: SwarmTask[];
};

export type TaskResult = {
  taskId: string;
  output: any;
};
