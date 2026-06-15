import { db } from "../config/database";

export class BillingEngine {

  // =========================
  // GET CURRENT MONTH COST
  // =========================
  async getMonthlyCost(businessId: string) {

    const result = await db.query(
      `
      SELECT COALESCE(SUM(cost_usd),0) as total
      FROM ai_cost_logs
      WHERE business_id = $1
      AND created_at >= date_trunc('month', NOW())
      `,
      [businessId]
    );

    return Number(result.rows[0].total);
  }

  // =========================
  // GENERATE INVOICE SNAPSHOT
  // =========================
  async generateInvoice(businessId: string) {

    const cost = await this.getMonthlyCost(businessId);

    const pricePerDollar = 1; // bisa diganti markup SaaS kamu
    const total = cost * pricePerDollar;

    return {
      businessId,
      period: new Date().toISOString().slice(0, 7),
      usageCost: cost,
      totalCharge: total,
      status: "pending"
    };
  }

  // =========================
  // SAVE INVOICE
  // =========================
  async saveInvoice(invoice: any) {

    await db.query(
      `
      INSERT INTO billing_invoices
      (business_id, period, usage_cost, total_charge, status, created_at)
      VALUES ($1,$2,$3,$4,$5,NOW())
      `,
      [
        invoice.businessId,
        invoice.period,
        invoice.usageCost,
        invoice.totalCharge,
        invoice.status
      ]
    );
  }
}
