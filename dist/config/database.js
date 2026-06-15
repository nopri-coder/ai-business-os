"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
exports.getTenantClient = getTenantClient;
exports.setDbTenant = setDbTenant;
exports.clearDbTenant = clearDbTenant;
require("dotenv/config");
const pg_1 = require("pg");
console.log("DB CONFIG", {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    database: process.env.DB_NAME,
});
exports.db = new pg_1.Pool({
    host: process.env.DB_HOST ||
        "127.0.0.1",
    port: Number(process.env.DB_PORT ||
        5432),
    user: process.env.DB_USER ||
        "u0_a398",
    password: process.env.DB_PASSWORD ||
        "",
    database: process.env.DB_NAME ||
        "postgres",
    max: 20,
});
exports.db.on("connect", () => {
    console.log("✅ PostgreSQL Connected");
});
exports.db.on("error", (err) => {
    console.error("❌ PostgreSQL Error", err);
});
async function getTenantClient(businessId) {
    const client = await exports.db.connect();
    await client.query(`
    SELECT set_config(
      'app.business_id',
      $1,
      true
    )
    `, [businessId]);
    return client;
}
async function setDbTenant(businessId) {
    return getTenantClient(businessId);
}
async function clearDbTenant() {
    return;
}
