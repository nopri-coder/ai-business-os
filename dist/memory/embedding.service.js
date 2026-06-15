"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbeddingService = void 0;
class EmbeddingService {
    async embed(text) {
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
exports.EmbeddingService = EmbeddingService;
