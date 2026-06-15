import { toolRegistry } from "./tool.bootstrap";
import { StreamManager } from "../streaming/stream.manager";

export class AgentStreamEngine {
  constructor(
    private stream: StreamManager
  ) {}

  async run({
    streamId,
    llmStream,
    context,
  }: any) {

    let buffer = "";

    for await (const chunk of llmStream) {

      const token =
        chunk?.choices?.[0]?.delta?.content || "";

      buffer += token;

      // ===================================
      // TOOL CALL DETECTION
      // ===================================
      if (
        buffer.includes("<tool_call>") &&
        buffer.includes("</tool_call>")
      ) {
        try {

          const toolCall =
            this.parseTool(buffer);

          this.stream.push(streamId, {
            type: "tool_call",
            tool: toolCall.name,
            args: toolCall.arguments,
          });

          const result =
            await toolRegistry.execute(
              toolCall.name,
              toolCall.arguments,
              context
            );

          this.stream.push(streamId, {
            type: "tool_result",
            tool: toolCall.name,
            result,
          });

          buffer = "";
          continue;

        } catch (error: any) {

          this.stream.push(streamId, {
            type: "error",
            error:
              error?.message ||
              "Tool execution failed",
          });

          buffer = "";
          continue;
        }
      }

      // ===================================
      // NORMAL TOKEN STREAM
      // ===================================
      if (token) {
        this.stream.push(streamId, {
          type: "token",
          content: token,
        });
      }
    }

    this.stream.push(streamId, {
      type: "done",
    });
  }

  private parseTool(buffer: string) {

    const match = buffer.match(
      /<tool_call>(.*?)<\/tool_call>/s
    );

    if (!match?.[1]) {
      throw new Error(
        "Invalid tool call payload"
      );
    }

    return JSON.parse(match[1]);
  }
}