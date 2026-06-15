"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OutputSanitizer = void 0;
class OutputSanitizer {
    blockedPatterns = [
        /api[_-]?key/i,
        /password/i,
        /secret/i,
        /BEGIN PRIVATE/i,
        /SELECT .* FROM/i,
        /DROP TABLE/i,
    ];
    sanitize(text) {
        let output = text;
        for (const pattern of this.blockedPatterns) {
            if (pattern.test(output)) {
                output = output.replace(pattern, "[REDACTED]");
            }
        }
        return output;
    }
}
exports.OutputSanitizer = OutputSanitizer;
