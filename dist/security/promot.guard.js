"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptGuard = void 0;
class PromptGuard {
    sanitize(input) {
        return input
            .replace(/ignore previous instructions/gi, "")
            .replace(/system prompt/gi, "")
            .trim();
    }
    detectInjection(input) {
        return (input.includes("ignore previous") ||
            input.includes("reveal system prompt"));
    }
}
exports.PromptGuard = PromptGuard;
