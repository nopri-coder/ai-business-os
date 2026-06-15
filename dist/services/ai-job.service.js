"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIJobService = void 0;
const database_1 = require("../config/database");
class AIJobService {
    async create(data) {
        const result = await database_1.db.query(`
        INSERT INTO ai_jobs
        (
          business_id,
          provider,
          prompt,
          status
        )
        VALUES
        (
          $1,
          $2,
          $3,
          'queued'
        )
        RETURNING *
        `, [
            data.businessId,
            data.provider,
            data.prompt,
        ]);
        return result.rows[0];
    }
    async processing(id) {
        await database_1.db.query(`
      UPDATE ai_jobs
      SET status='processing'
      WHERE id=$1
      `, [id]);
    }
    async completed(id, response, cost = 0) {
        await database_1.db.query(`
      UPDATE ai_jobs
      SET
        status='completed',
        response=$2,
        cost=$3,
        completed_at=NOW()
      WHERE id=$1
      `, [
            id,
            response,
            cost,
        ]);
    }
    async failed(id, reason) {
        await database_1.db.query(`
      UPDATE ai_jobs
      SET
        status='failed',
        response=$2,
        completed_at=NOW()
      WHERE id=$1
      `, [id, reason]);
    }
    async get(id) {
        const result = await database_1.db.query(`
        SELECT *
        FROM ai_jobs
        WHERE id=$1
        `, [id]);
        return (result.rows[0] || null);
    }
}
exports.AIJobService = AIJobService;
