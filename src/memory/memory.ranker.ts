export interface RankedMemory {
  score: number;
  memory: any;
}

export class MemoryRanker {
  rank(
    memories: RankedMemory[],
    limit = 5
  ) {
    return memories
      .sort(
        (a, b) => b.score - a.score
      )
      .slice(0, limit);
  }
}
