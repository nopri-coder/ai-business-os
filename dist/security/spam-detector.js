"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpamDetector = void 0;
class SpamDetector {
    isSpam(message) {
        const spamPatterns = [
            /(buy now)/i,
            /(free money)/i,
            /(click here)/i,
            /(subscribe)/i
        ];
        let score = 0;
        for (const pattern of spamPatterns) {
            if (pattern.test(message)) {
                score += 1;
            }
        }
        // terlalu banyak huruf kapital
        const caps = (message.match(/[A-Z]/g) || []).length;
        if (caps > message.length * 0.7) {
            score += 1;
        }
        return score >= 2;
    }
}
exports.SpamDetector = SpamDetector;
