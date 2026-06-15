export class EmbeddingService {
  async embed(text: string): Promise<number[]> {
    /**
     * nanti ganti ke Gemini/OpenAI
     */

    const fake = text
      .split("")
      .slice(0, 128)
      .map((c) => c.charCodeAt(0) / 255);

    return fake;
  }
}
