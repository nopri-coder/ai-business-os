"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.whatsappWorker = void 0;
const bullmq_1 = require("bullmq");
const redis_1 = require("../config/redis");
const database_1 = require("../config/database");
const ws_server_1 = require("../realtime/ws.server");
const crypto_1 = require("crypto");
exports.whatsappWorker = new bullmq_1.Worker("whatsapp-ingestion", async (job) => {
    const msg = job.data;
    const messageId = msg.messageId || (0, crypto_1.randomUUID)();
    const exists = await database_1.db.query(`SELECT id FROM whatsapp_messages WHERE message_id=$1 LIMIT 1`, [messageId]);
    if (exists.rows.length > 0)
        return "DUPLICATE";
    await database_1.db.query(`
      INSERT INTO whatsapp_messages(
        message_id,
        business_id,
        customer_id,
        phone,
        text,
        status,
        created_at
      )
      VALUES ($1,$2,$3,$4,$5,'received',NOW())
      `, [
        messageId,
        msg.businessId,
        msg.customerId,
        msg.phone,
        msg.text,
    ]);
    await database_1.db.query(`
      INSERT INTO ai_jobs(
        business_id,
        provider,
        prompt,
        status,
        source
      )
      VALUES ($1,'whatsapp-ai',$2,'queued','whatsapp')
      `, [msg.businessId, msg.text]);
    ws_server_1.io?.to(msg.businessId).emit("whatsapp-received", {
        messageId,
        text: msg.text,
        customerId: msg.customerId,
        timestamp: Date.now(),
    });
    return "FORWARDED";
}, {
    connection: redis_1.redis,
    concurrency: 20,
});
