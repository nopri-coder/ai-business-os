"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsAppDispatcher = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = __importDefault(require("../../config/redis"));
const database_1 = require("../../config/database");
class WhatsAppDispatcher {
    initialized = false;
    start() {
        if (this.initialized)
            return;
        this.initialized =
            true;
        new bullmq_1.Worker("whatsapp-response", async (job) => {
            const { businessId, customerId, phone, message, } = job.data;
            try {
                console.log("📤 WhatsApp SEND", {
                    phone,
                    message,
                });
                await database_1.db.query(`
            INSERT INTO whatsapp_outbox
            (
              business_id,
              customer_id,
              phone,
              message,
              status
            )
            VALUES
            (
              $1,
              $2,
              $3,
              $4,
              'sent'
            )
            `, [
                    businessId,
                    customerId,
                    phone,
                    message,
                ]);
                return {
                    success: true,
                };
            }
            catch (err) {
                console.error(err);
                await database_1.db.query(`
            INSERT INTO whatsapp_outbox
            (
              business_id,
              customer_id,
              phone,
              message,
              status
            )
            VALUES
            (
              $1,
              $2,
              $3,
              $4,
              'failed'
            )
            `, [
                    businessId,
                    customerId,
                    phone,
                    message,
                ]);
                throw err;
            }
        }, {
            connection: redis_1.default,
            concurrency: 20,
        });
    }
}
exports.WhatsAppDispatcher = WhatsAppDispatcher;
