import { db } from "../config/database";

export class BusinessRepository {

  async create(id: string, name: string) {

    const query = `
      INSERT INTO businesses(id, name)
      VALUES($1, $2)
      RETURNING *
    `;

    const result = await db.query(query, [
      id,
      name
    ]);

    return result.rows[0];
  }

  async findAll() {

    const result = await db.query(`
      SELECT *
      FROM businesses
      ORDER BY created_at DESC
    `);

    return result.rows;
  }

  async findById(id: string) {

    const result = await db.query(
      `
      SELECT *
      FROM businesses
      WHERE id = $1
      `,
      [id]
    );

    return result.rows[0];
  }

  // 🔥 NEW: penting untuk multi-tenant validation
  async exists(id: string) {

    const result = await db.query(
      `
      SELECT 1
      FROM businesses
      WHERE id = $1
      LIMIT 1
      `,
      [id]
    );

    return (result.rowCount ?? 0) > 0;
  }

}