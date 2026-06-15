"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReflectionScorer = void 0;
class ReflectionScorer {
    score(input, output) {
        const lengthScore = Math.min(output.length / 500, 1);
        return Number(lengthScore.toFixed(2));
    }
}
exports.ReflectionScorer = ReflectionScorer;
