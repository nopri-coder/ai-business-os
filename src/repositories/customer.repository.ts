import { db } from "../config/database";

export class CustomerRepository {

  async findByPhone(
    businessId: string,
    phone: string
  ) {
    const result = await db.query(
      `
      SELECT *
      FROM customers
      WHERE business_id = $1
      AND phone = $2
      LIMIT 1
      `,
      [businessId, phone]
    );

    return result.rows[0] || null;
  }

  async create(
    businessId: string,
    phone: string
  ) {
    const result = await db.query(
      `
      INSERT INTO customers
      (
        business_id,
        phone,
        name
      )
      VALUES
      (
        $1,
        $2,
        $3
      )
      RETURNING *
      `,
      [
        businessId,
        phone,
        `Customer ${phone}` // default name → FIX NOT NULL ERROR
      ]
    );

    return result.rows[0];
  }

}