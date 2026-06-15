"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoryRanker = void 0;
class MemoryRanker {
    rank(memories, limit = 5) {
        return memories
            .sort((a, b) => b.score - a.score)
            .slice(0, limit);
    }
}
exports.MemoryRanker = MemoryRanker;
