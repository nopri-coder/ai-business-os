"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAIStreamProvider = void 0;
const openai_1 = __importDefault(require("openai"));
class OpenAIStreamProvider {
    async *streamRaw({ apiKey, model, prompt, }) {
        if (!apiKey) {
            throw new Error("OPENAI_API_KEY not configured");
        }
        const client = new openai_1.default({
            apiKey,
        });
        const stream = await client.chat.completions.create({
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
            const token = part.choices?.[0]?.delta?.content;
            if (!token)
                continue;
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
exports.OpenAIStreamProvider = OpenAIStreamProvider;
