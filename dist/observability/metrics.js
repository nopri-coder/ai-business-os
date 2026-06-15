"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recordMetric = recordMetric;
const database_1 = require("../config/database");
/**
 * =====================================
 * HYPERSCALE METRICS ENGINE
 * =====================================
 * NOTE: production upgrade target -> Prometheus / OpenTelemetry
 */
async function recordMetric(type, value) {
    try {
        await database_1.db.query(`
      INSERT INTO metrics(type, value, created_at)
      VALUES ($1, $2, NOW())
      `, [type, value]);
    }
    catch (err) {
        console.error("[METRIC ERROR]", err);
    }
}
