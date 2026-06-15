import { db } from "../config/database";

export class BillingService {

async addUsage(
businessId: string,
cost: number
) {
const month =
new Date()
.toISOString()
.slice(0, 7);

await db.query(
  `
  INSERT INTO ai_billing
  (
    business_id,
    month,
    total_cost,
    total_requests
  )
  VALUES
  (
    $1,
    $2,
    $3,
    1
  )
  ON CONFLICT
  (
    business_id,
    month
  )
  DO UPDATE SET
    total_cost =
      ai_billing.total_cost
      + EXCLUDED.total_cost,
    total_requests =
      ai_billing.total_requests
      + 1
  `,
  [
    businessId,
    month,
    cost
  ]
);

}

async getSummary(
businessId: string
) {
const result =
await db.query(
"SELECT month, total_requests, total_cost FROM ai_billing WHERE business_id = $1 ORDER BY month DESC",
[businessId]
);

return result.rows;

}

async getCurrentBalance(
businessId: string
) {
const result =
await db.query(
"SELECT COALESCE( SUM(total_cost), 0 ) as balance FROM ai_billing WHERE business_id = $1",
[businessId]
);

return result.rows[0];

}
}