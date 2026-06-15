"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReflectionMemory = void 0;
const reflection_scorer_1 = require("./reflection.scorer");
class ReflectionMemory {
    scorer = new reflection_scorer_1.ReflectionScorer();
    async create(params) {
        const score = this.scorer.score(params.input, params.output);
        return {
            score,
            success: score >= 0.5,
            lesson: score >= 0.5
                ? "successful_pattern"
                : "needs_improvement",
            createdAt: new Date().toISOString(),
        };
    }
}
exports.ReflectionMemory = ReflectionMemory;
