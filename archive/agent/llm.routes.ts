import { GoogleGenAI } from "@google/genai";
import { OpenAIStreamProvider } from "../streaming/openai.stream";

export async function routeLLMStream(
  prompt: string,
  config: any,
  onToken: (token: string) => void
) {
  const provider =
    config?.provider ||
    process.env.DEFAULT_AI_PROVIDER ||
    "gemini";

  console.log("LLM STREAM ROUTER", { provider });

  switch (provider) {
    // =========================
    // GEMINI STREAMING
    // =========================
    case "gemini": {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("GEMINI_API_KEY_MISSING");

      const ai = new GoogleGenAI({ apiKey });

      const stream = await ai.models.generateContentStream({
        model: config?.model || "gemini-2.5-flash",
        contents: prompt,
      });

      for await (const chunk of stream) {
        const text = chunk.text || "";
        if (text) onToken(text);
      }

      return;
    }

    // =========================
    // OPENAI STREAMING
    // =========================
    case "openai":
    default: {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error("OPENAI_API_KEY_MISSING");

      const openai = new OpenAIStreamProvider();

      for await (const chunk of openai.streamRaw({
        apiKey,
        model: config?.model || "gpt-4o-mini",
        prompt,
      })) {
        if (chunk.type === "token") {
          onToken(chunk.content);
        }
      }

      return;
    }
  }
}
