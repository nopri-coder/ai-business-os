"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmartRouterEngine = void 0;
class SmartRouterEngine {
    route(prompt) {
        const length = prompt.length;
        // simple heuristic v1
        if (length < 50) {
            return "gemini"; // murah, cepat
        }
        if (length < 200) {
            return "openai"; // balance
        }
        return "grok"; // heavy reasoning
    }
}
exports.SmartRouterEngine = SmartRouterEngine;
