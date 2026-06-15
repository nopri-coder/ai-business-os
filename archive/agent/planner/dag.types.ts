export interface DAGNode {
id: string;

type:
| "memory"
| "llm"
| "tool"
| "agent"
| "reflection";

input: any;

dependsOn?: string[];

metadata?: Record<string, any>;
}

export interface DAGPlan {
id: string;

businessId: string;

nodes: DAGNode[];

createdAt: string;
}
