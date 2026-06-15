"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setBusinessContext = setBusinessContext;
exports.clearBusinessContext = clearBusinessContext;
const database_1 = require("./database");
async function setBusinessContext(businessId) {
    await database_1.db.query(`SET app.business_id = $1`, [businessId]);
}
async function clearBusinessContext() {
    await database_1.db.query(`RESET app.business_id`);
}
