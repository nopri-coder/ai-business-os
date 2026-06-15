export type ExecutionTask = {
  id: string;
  agent: "memory-agent" | "tool-agent" | "llm-agent" | "reason-agent";
  input: any;
  dependencies?: string[];
};

export type ExecutionPlan = {
  planId: string;
  businessId: string;
  tasks: ExecutionTask[];
};

export type ExecutionResult = {
  taskId: string;
  output: any;
  agent: string;
};
