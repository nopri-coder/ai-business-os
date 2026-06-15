import { db } from "../config/database";
import { EmbeddingService } from "./embedding.service";
import { MemoryRecord } from "./memory.types";
import { cosineSimilarity }
from "../utils/vector.utils";
import { MemoryRanker }
from "./memory.ranker";

export class VectorMemoryV2 {
  private embedder = new EmbeddingService();

  async store(
    memory: MemoryRecord
  ) {
    const embedding =
      await this.embedder.embed(
        `${memory.input}\n${memory.output}`
      );

    await db.query(
      `
      INSERT INTO memory_vectors(
        business_id,
        input,
        output,
        trace_id,
        embedding
      )
      VALUES(
        $1,$2,$3,$4,$5
      )
      `,
      [
        memory.businessId,
        memory.input,
        memory.output,
        memory.traceId,
        JSON.stringify(embedding),
      ]
    );
  }

  async search(params: {
    businessId: string;
    query: string;
    limit?: number;
  }) {
    const queryEmbedding =
      await this.embedder.embed(
        params.query
      );

    const rows = await db.query(
      `
      SELECT *
      FROM memory_vectors
      WHERE business_id=$1
      ORDER BY created_at DESC
      LIMIT 100
      `,
      [params.businessId]
    );

    const ranker =
  new MemoryRanker();

    const scored = rows.rows.map(
      (row: any) => {
        const memoryEmbedding =
          JSON.parse(row.embedding);

        const score =
          cosineSimilarity(
            queryEmbedding,
            memoryEmbedding
          );

        return {
          ...row,
          score,
        };
      }
    );

    scored.sort(
      (a, b) =>
        b.score - a.score
    );

    return scored.slice(
      0,
      params.limit || 5
    );
  }
}

function cosineSimilarity(
  a: number[],
  b: number[]
) {
  let dot = 0;
  let magA = 0;
  let magB = 0;

  for (
    let i = 0;
    i < Math.min(a.length, b.length);
    i++
  ) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }

  return (
    dot /
    (
      Math.sqrt(magA) *
      Math.sqrt(magB)
    )
  );
}
