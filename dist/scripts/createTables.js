"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const database_1 = require("../config/database");
async function createTables() {
    try {
        const schemaPath = path_1.default.join(process.cwd(), "src", "database", "schema.sql");
        const sql = fs_1.default.readFileSync(schemaPath, "utf8");
        await database_1.db.query(sql);
        console.log("Tables created successfully");
        process.exit(0);
    }
    catch (error) {
        console.error("Error creating tables:", error);
        process.exit(1);
    }
}
createTables();
