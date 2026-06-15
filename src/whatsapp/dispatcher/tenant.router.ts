import { db } from "../../config/database";

export interface TenantContext {
  businessId: string;
  plan: string;
  status: "active" | "suspended";
  config: any;
}

/**
 * Resolve tenant from phone number or business mapping
 */
export class TenantRouter {
  async resolveByPhone(phone: string): Promise<TenantContext | null> {

    const result = await db.query(
      `
      SELECT 
        b.id as business_id,
        b.plan,
        b.status,
        b.config
      FROM whatsapp_numbers w
      JOIN businesses b ON b.id = w.business_id
      WHERE w.phone = $1
      LIMIT 1
      `,
      [phone]
    );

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
  validateTenant(tenant: TenantContext) {
    if (!tenant) {
      throw new Error("TENANT_NOT_FOUND");
    }

    if (tenant.status === "suspended") {
      throw new Error("TENANT_SUSPENDED");
    }

    return true;
  }
}
