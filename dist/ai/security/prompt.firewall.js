"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptFirewall = void 0;
const prompt_guard_1 = require("./prompt.guard");
class PromptFirewall {
    guard = new prompt_guard_1.PromptGuard();
    enforce(userMessage) {
        // ==========================
        // STEP 1: SANITIZE INPUT
        // ==========================
        const clean = this.guard.sanitize(userMessage);
        // ==========================
        // STEP 2: RISK SCORING
        // ==========================
        const riskScore = this.guard.scoreRisk(clean);
        // ==========================
        // STEP 3: BLOCKING RULES
        // ==========================
        if (this.guard.isMalicious(clean)) {
            throw new Error("🚨 Prompt blocked: malicious pattern detected");
        }
        if (riskScore > 80) {
            throw new Error("🚨 Prompt blocked: high risk injection detected");
        }
        return {
            safe: true,
            input: clean,
            riskScore,
        };
    }
}
exports.PromptFirewall = PromptFirewall;
