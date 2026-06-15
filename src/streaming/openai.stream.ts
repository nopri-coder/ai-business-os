import OpenAI from "openai";
import { StreamChunk } from "./types";

export class OpenAIStreamProvider {
  async *streamRaw({
    apiKey,
    model,
    prompt,
  }: {
    apiKey: string;
    model: string;
    prompt: string;
  }): AsyncGenerator<StreamChunk> {
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY not configured"
      );
    }

    const client = new OpenAI({
      apiKey,
    });

    const stream =
      await client.chat.completions.create({
        model,
        stream: true,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

    for await (const part of stream) {
      const token =
        part.choices?.[0]?.delta?.content;

      if (!token) continue;

      yield {
        type: "token",
        content: token,
      };
    }

    yield {
      type: "done",
    };
  }
}
