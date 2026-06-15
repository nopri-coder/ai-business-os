"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ModelRouter = void 0;
class ModelRouter {
    async route(req) {
        const { businessId, message, contextLength, costPreference = "balanced", latencyPreference = "balanced" } = req;
        const complexityScore = this.analyzeComplexity(message, contextLength);
        // ==========================
        // 1. LONG CONTEXT ROUTING
        // ==========================
        if (contextLength > 8000) {
            return {
                provider: "openai",
                model: "gpt-4-turbo",
                fallbackChain: ["claude-3-opus", "gemini-1.5-pro"],
                reason: "LONG_CONTEXT"
            };
        }
        // ==========================
        // 2. PREMIUM QUALITY MODE
        // ==========================
        if (costPreference === "premium" || complexityScore > 0.8) {
            return {
                provider: "openai",
                model: "gpt-4.1",
                fallbackChain: ["claude-3-opus", "gpt-4-turbo"],
                reason: "PREMIUM_COMPLEX_REASONING"
            };
        }
        // ==========================
        // 3. FAST MODE (LOW COST)
        // ==========================
        if (costPreference === "low" || latencyPreference === "fast") {
            return {
                provider: "openai",
                model: "gpt-3.5-turbo",
                fallbackChain: ["gemini-flash", "claude-haiku"],
                reason: "LOW_COST_FAST_MODE"
            };
        }
        // ==========================
        // 4. DEFAULT BALANCED ROUTE
        // ==========================
        return {
            provider: "openai",
            model: "gpt-4o-mini",
            fallbackChain: ["gpt-3.5-turbo", "gemini-pro"],
            reason: "BALANCED_DEFAULT"
        };
    }
    /**
     * ==========================
     * SIMPLE COMPLEXITY ANALYSIS ENGINE
     * ==========================
     */
    analyzeComplexity(message, contextLength) {
        let score = 0;
        // panjang prompt
        if (message.length > 500)
            score += 0.3;
        // keyword reasoning
        if (message.includes("analyze") ||
            message.includes("build") ||
            message.includes("architecture") ||
            message.includes("explain")) {
            score += 0.3;
        }
        // context heavy
        if (contextLength > 3000)
            score += 0.2;
        // multi-step reasoning signal
        if (message.includes("step by step")) {
            score += 0.2;
        }
        return Math.min(score, 1);
    }
}
exports.ModelRouter = ModelRouter;
