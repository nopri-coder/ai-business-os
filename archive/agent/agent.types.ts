export type ToolCall = {
  name: string;
  arguments: any;
};

export type AgentChunk =
  | { type: "token"; content: string }
  | { type: "tool_call"; tool: ToolCall }
  | { type: "tool_result"; result: any }
  | { type: "done" };
