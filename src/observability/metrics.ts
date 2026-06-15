import { db } from "../config/database";

/**
 * =====================================
 * HYPERSCALE METRICS ENGINE
 * =====================================
 * NOTE: production upgrade target -> Prometheus / OpenTelemetry
 */
export async function recordMetric(type: string, value: number) {
  try {
    await db.query(
      `
      INSERT INTO metrics(type, value, created_at)
      VALUES ($1, $2, NOW())
      `,
      [type, value]
    );
  } catch (err) {
    console.error("[METRIC ERROR]", err);
  }
}
