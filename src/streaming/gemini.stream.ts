import { GoogleGenAI } from "@google/genai";

export class GeminiStreamProvider {
  private ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY!,
  });

  async generate(prompt: string) {
    const res = await this.ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    if (!res?.text) throw new Error("EMPTY_GEMINI_RESPONSE");

    return res.text;
  }
}
