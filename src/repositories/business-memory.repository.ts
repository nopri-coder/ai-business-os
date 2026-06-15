import { db }
from "../config/database";

export interface BusinessMemoryData {
businessId: string;
category: string;
content: string;
}

export class BusinessMemoryRepository {

async create(
data: BusinessMemoryData
) {

const result = await db.query(
  `
  INSERT INTO business_memories
  (
    business_id,
    category,
    content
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
    data.businessId,
    data.category,
    data.content
  ]
);

return result.rows[0];

}

async getByBusiness(
businessId: string
) {

const result = await db.query(
  `
  SELECT *
  FROM business_memories
  WHERE business_id = $1
  ORDER BY created_at DESC
  `,
  [businessId]
);

return result.rows;

}

async getByCategory(
businessId: string,
category: string
) {

const result = await db.query(
  `
  SELECT *
  FROM business_memories
  WHERE business_id = $1
  AND category = $2
  ORDER BY created_at DESC
  `,
  [
    businessId,
    category
  ]
);

return result.rows;

}

async getOne(
id: string
) {

const result = await db.query(
  `
  SELECT *
  FROM business_memories
  WHERE id = $1
  LIMIT 1
  `,
  [id]
);

return result.rows[0] || null;

}

async update(
id: string,
content: string
) {

const result = await db.query(
  `
  UPDATE business_memories
  SET
    content = $2,
    updated_at = NOW()
  WHERE id = $1
  RETURNING *
  `,
  [
    id,
    content
  ]
);

return result.rows[0];

}

async delete(
id: string
) {

await db.query(
  `
  DELETE FROM business_memories
  WHERE id = $1
  `,
  [id]
);

return true;

}
}
