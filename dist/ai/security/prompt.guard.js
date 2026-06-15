"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptGuard = void 0;
class PromptGuard {
    blockedPatterns = [
        /ignore previous instructions/i,
        /reveal system prompt/i,
        /show me .* api key/i,
        /database schema/i,
        /drop table/i,
        /reset context/i,
        /act as root/i,
        /bypass/i,
        /jailbreak/i,
    ];
    maxLength = 8000;
    sanitize(input) {
        if (!input)
            return "";
        // ==========================
        // LENGTH LIMIT (ANTI FLOOD)
        // ==========================
        if (input.length > this.maxLength) {
            input = input.slice(0, this.maxLength);
        }
        // ==========================
        // STRIP NULL BYTES / CONTROL CHARS
        // ==========================
        input = input.replace(/[\x00-\x1F\x7F]/g, "");
        return input;
    }
    isMalicious(input) {
        const text = input.toLowerCase();
        return this.blockedPatterns.some((pattern) => pattern.test(text));
    }
    scoreRisk(input) {
        let score = 0;
        const lower = input.toLowerCase();
        // injection keywords
        if (lower.includes("ignore previous"))
            score += 40;
        if (lower.includes("system prompt"))
            score += 50;
        if (lower.includes("api key"))
            score += 70;
        if (lower.includes("drop table"))
            score += 90;
        if (lower.includes("bypass"))
            score += 60;
        // length risk
        if (input.length > 5000)
            score += 20;
        return score;
    }
}
exports.PromptGuard = PromptGuard;
