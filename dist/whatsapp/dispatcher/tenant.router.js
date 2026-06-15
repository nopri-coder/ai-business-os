"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TenantRouter = void 0;
const database_1 = require("../../config/database");
/**
 * Resolve tenant from phone number or business mapping
 */
class TenantRouter {
    async resolveByPhone(phone) {
        const result = await database_1.db.query(`
      SELECT 
        b.id as business_id,
        b.plan,
        b.status,
        b.config
      FROM whatsapp_numbers w
      JOIN businesses b ON b.id = w.business_id
      WHERE w.phone = $1
      LIMIT 1
      `, [phone]);
        if (result.rows.length === 0) {
            return null;
        }
        const row = result.rows[0];
        return {
            businessId: row.business_id,
            plan: row.plan,
            status: row.status,
            config: row.config || {},
        };
    }
    /**
     * Guard tenant access
     */
    validateTenant(tenant) {
        if (!tenant) {
            throw new Error("TENANT_NOT_FOUND");
        }
        if (tenant.status === "suspended") {
            throw new Error("TENANT_SUSPENDED");
        }
        return true;
    }
}
exports.TenantRouter = TenantRouter;
