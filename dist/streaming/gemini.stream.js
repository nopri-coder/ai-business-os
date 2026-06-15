"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiStreamProvider = void 0;
const genai_1 = require("@google/genai");
class GeminiStreamProvider {
    ai = new genai_1.GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
    });
    async generate(prompt) {
        const res = await this.ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        if (!res?.text)
            throw new Error("EMPTY_GEMINI_RESPONSE");
        return res.text;
    }
}
exports.GeminiStreamProvider = GeminiStreamProvider;
