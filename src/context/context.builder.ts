import { db } from "../config/database";

export class ContextBuilder {

  async build(businessId: string, message: string) {

    const history = await db.query(
      `SELECT message, response
       FROM ai_history
       WHERE business_id = $1
       ORDER BY created_at DESC
       LIMIT 5`,
      [businessId]
    );

    const memory = history.rows
      .map(r => `User: ${r.message}\nAI: ${r.response}`)
      .join("\n");

    return `
Business Context:
${memory}

Current Message:
${message}
    `;
  }
}
