"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GrokProvider = void 0;
class GrokProvider {
    async generate(prompt, apiKey, model) {
        return `Grok Response: ${prompt}`;
    }
}
exports.GrokProvider = GrokProvider;
