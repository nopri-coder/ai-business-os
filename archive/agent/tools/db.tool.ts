import { db } from "../../config/database";

export async function dbTool(args: any) {
  const { sql } = args;

  const result = await db.query(sql);
  return result.rows;
}
