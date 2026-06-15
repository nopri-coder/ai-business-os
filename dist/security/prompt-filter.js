"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptFilter = void 0;
class PromptFilter {
    dangerousPatterns = [
        /ignore previous instructions/i,
        /reveal system prompt/i,
        /you are now/i,
        /act as/i,
        /system prompt/i
    ];
    clean(message) {
        let cleaned = message;
        for (const pattern of this.dangerousPatterns) {
            cleaned = cleaned.replace(pattern, "[FILTERED]");
        }
        return cleaned;
    }
    isInjectionAttempt(message) {
        return this.dangerousPatterns.some(p => p.test(message));
    }
}
exports.PromptFilter = PromptFilter;
