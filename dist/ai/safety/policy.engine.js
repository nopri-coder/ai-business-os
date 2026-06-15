"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyEngine = void 0;
class PolicyEngine {
    bannedWords = [
        "hack",
        "exploit",
        "steal",
        "inject",
        "bypass"
    ];
    evaluate(text) {
        const lower = text.toLowerCase();
        for (const word of this.bannedWords) {
            if (lower.includes(word)) {
                return {
                    allowed: false,
                    reason: `Blocked due to policy violation: ${word}`
                };
            }
        }
        return {
            allowed: true
        };
    }
}
exports.PolicyEngine = PolicyEngine;
