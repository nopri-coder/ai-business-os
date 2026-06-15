"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingEngine = void 0;
const database_1 = require("../config/database");
class BillingEngine {
    // =========================
    // GET CURRENT MONTH COST
    // =========================
    async getMonthlyCost(businessId) {
        const result = await database_1.db.query(`
      SELECT COALESCE(SUM(cost_usd),0) as total
      FROM ai_cost_logs
      WHERE business_id = $1
      AND created_at >= date_trunc('month', NOW())
      `, [businessId]);
        return Number(result.rows[0].total);
    }
    // =========================
    // GENERATE INVOICE SNAPSHOT
    // =========================
    async generateInvoice(businessId) {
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
    async saveInvoice(invoice) {
        await database_1.db.query(`
      INSERT INTO billing_invoices
      (business_id, period, usage_cost, total_charge, status, created_at)
      VALUES ($1,$2,$3,$4,$5,NOW())
      `, [
            invoice.businessId,
            invoice.period,
            invoice.usageCost,
            invoice.totalCharge,
            invoice.status
        ]);
    }
}
exports.BillingEngine = BillingEngine;
