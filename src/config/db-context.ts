import { db } from "./database";

export async function setBusinessContext(businessId: string) {
  await db.query(`SET app.business_id = $1`, [businessId]);
}

export async function clearBusinessContext() {
  await db.query(`RESET app.business_id`);
}
