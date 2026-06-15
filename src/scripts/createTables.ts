import fs from "fs";
import path from "path";
import { db } from "../config/database";

async function createTables() {
  try {
    const schemaPath = path.join(
      process.cwd(),
      "src",
      "database",
      "schema.sql"
    );

    const sql = fs.readFileSync(schemaPath, "utf8");

    await db.query(sql);

    console.log("Tables created successfully");

    process.exit(0);
  } catch (error) {
    console.error("Error creating tables:", error);

    process.exit(1);
  }
}

createTables();
