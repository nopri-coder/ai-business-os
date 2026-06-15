export type StreamChunk =
  | {
      type: "token";
      content: string;
    }
  | {
      type: "done";
    }
  | {
      type: "error";
      error: string;
    }
  | {
      type: "tool_call";
      tool: string;
      args?: any;
    }
  | {
      type: "tool_result";
      tool: string;
      result?: any;
    };