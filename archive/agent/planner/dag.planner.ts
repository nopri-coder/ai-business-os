import { randomUUID } from "crypto";

import { DAGPlan, DAGNode }
from "./dag.types";

export class DAGPlanner {

plan(input: {
businessId: string;
message: string;
memoryContext?: string;
}): DAGPlan {

const id = randomUUID();

/**
 * =====================================================
 * SIMPLE INTELLIGENCE SPLITTING
 * =====================================================
 */
const nodes: DAGNode[] = [
  {
    id: "observe",
    type: "memory",
    input: input.message,
  },

  {
    id: "think",
    type: "llm",
    dependsOn: ["observe"],
    input: {
      prompt: this.buildPrompt(input),
    },
  },

  {
    id: "tool-exec",
    type: "tool",
    dependsOn: ["think"],
    input: {
      action: "auto-select",
    },
  },

  {
    id: "reflect",
    type: "reflection",
    dependsOn: ["tool-exec"],
    input: {},
  },
];

return {
  id,
  businessId: input.businessId,
  nodes,
  createdAt: new Date().toISOString(),
};

}

private buildPrompt(input: any) {
return `
You are a reasoning engine.

USER:
${input.message}

MEMORY:
${input.memoryContext || "none"}

Return structured plan steps.
`;
}
}
