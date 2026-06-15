"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContextBuilder = void 0;
class ContextBuilder {
    build(memories = []) {
        if (!Array.isArray(memories)) {
            return "";
        }
        return memories
            .map((m) => `
INPUT:
${m.input || ""}

OUTPUT:
${m.output || ""}
`)
            .join("\n");
    }
}
exports.ContextBuilder = ContextBuilder;
