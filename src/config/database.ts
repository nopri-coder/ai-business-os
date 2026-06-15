import "dotenv/config";

import {
  Pool,
  PoolClient,
} from "pg";

console.log("DB CONFIG", {
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database:
    process.env.DB_NAME,
});

export const db =
  new Pool({
    host:
      process.env.DB_HOST ||
      "127.0.0.1",

    port: Number(
      process.env.DB_PORT ||
        5432
    ),

    user:
      process.env.DB_USER ||
      "u0_a398",

    password:
      process.env.DB_PASSWORD ||
      "",

    database:
      process.env.DB_NAME ||
      "postgres",

    max: 20,
  });

db.on(
  "connect",
  () => {
    console.log(
      "✅ PostgreSQL Connected"
    );
  }
);

db.on(
  "error",
  (err) => {
    console.error(
      "❌ PostgreSQL Error",
      err
    );
  }
);

export async function getTenantClient(
  businessId: string
): Promise<PoolClient> {
  const client =
    await db.connect();

  await client.query(
    `
    SELECT set_config(
      'app.business_id',
      $1,
      true
    )
    `,
    [businessId]
  );

  return client;
}

export async function setDbTenant(
businessId: string
) {
return getTenantClient(businessId);
}

export async function clearDbTenant() {
return;
}
