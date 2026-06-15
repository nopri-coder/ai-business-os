"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorMemoryLayer = void 0;
const database_1 = require("../config/database");
class VectorMemoryLayer {
    async store(data) {
        try {
            await database_1.db.query(`
        INSERT INTO ai_memory
        (
          business_id,
          input,
          output,
          trace_id,
          created_at
        )
        VALUES
        (
          $1,
          $2,
          $3,
          $4,
          NOW()
        )
        `, [
                data.businessId,
                data.input,
                data.output,
                data.traceId ||
                    "no-trace",
            ]);
        }
        catch (err) {
            console.error("Memory store failed", err);
        }
    }
    async search({ businessId, query, limit = 5, }) {
        const result = await database_1.db.query(`
        SELECT *
        FROM ai_memory
        WHERE business_id=$1
        ORDER BY created_at DESC
        LIMIT $2
        `, [businessId, limit]);
        return result.rows;
    }
}
exports.VectorMemoryLayer = VectorMemoryLayer;
