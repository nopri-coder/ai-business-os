"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiProvider = void 0;
class GeminiProvider {
    async generate(prompt, apiKey, model = "gemini-3.1-flash-lite") {
        if (!apiKey)
            throw new Error("Missing Gemini API key");
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
            }),
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data?.error?.message || "GEMINI_FAILED");
        }
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text)
            throw new Error("INVALID_GEMINI_RESPONSE");
        return text;
    }
}
exports.GeminiProvider = GeminiProvider;
